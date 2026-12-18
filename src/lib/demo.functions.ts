import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader, setResponseHeader } from "@tanstack/react-start/server";
import { demoSchema, demoRecord, ignoreDemoSubmission } from "@/lib/demo-schema";
import { clientIp } from "@/lib/request-security";
import { createContactRateLimiter } from "@/lib/contact-rate-limit";
export { demoSchema } from "@/lib/demo-schema";

const takeContactSlot = createContactRateLimiter();

export const submitDemoRequest = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => demoSchema.parse(d))
  .handler(async ({ data }) => {
    setResponseHeader("Cache-Control", "no-store");
    const now = Date.now();
    if (ignoreDemoSubmission(data, now)) return { ok: true };
    const ip = clientIp(getRequestHeader, "contact");
    const quota = takeContactSlot(ip, now);
    if (!quota.allowed) {
      setResponseHeader("Retry-After", String(quota.retryAfter));
      throw new Error("Too many requests. Please wait ten minutes or email info@astelytics.com.");
    }
    const secret = process.env["TURNSTILE_SECRET_KEY"];
    const siteKey = process.env["VITE_TURNSTILE_SITE_KEY"] || import.meta.env["VITE_TURNSTILE_SITE_KEY"];
    if (siteKey && !secret)
      throw new Error("Anti-spam verification is not fully configured. Please contact info@astelytics.com.");
    if (secret) {
      if (!data.turnstile_token) throw new Error("Please complete anti-spam verification.");
      const body = new URLSearchParams({ secret, response: data.turnstile_token });
      if (ip !== "contact") body.set("remoteip", ip);
      try {
        const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
          method: "POST",
          body,
          signal: AbortSignal.timeout(10000),
        });
        const result = (await response.json()) as { success?: boolean; action?: string; hostname?: string };
        const host = getRequestHeader("host")?.split(":")[0];
        if (
          !response.ok ||
          result.success !== true ||
          result.action !== "demo_request" ||
          (host && result.hostname !== host)
        )
          throw new Error("Verification failed");
      } catch {
        throw new Error("Anti-spam verification failed. Please retry.");
      }
    }
    const record = demoRecord(data, now);

    // 1. Сначала отправляем письмо через Web3Forms (не зависит от Lovable/Supabase)
    const mailRes = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "User-Agent": "AstelyticsWebsite/1.0",
      },
      body: JSON.stringify({
        access_key: "05402c02-7c33-447b-b426-48936191ae10", // <--- ЗАМЕНИ НА НОВЫЙ КЛЮЧ ИЗ WEB3FORMS
        subject: "New Demo Request — Astelytics",
        from_name: "Astelytics Website",
        ...record,
      }),
      signal: AbortSignal.timeout(8000),
    });

    if (!mailRes.ok) {
      const errText = await mailRes.text().catch(() => "");
      throw new Error(`Web3Forms error ${mailRes.status}: ${errText || "Could not submit request"}`);
    }

    // 2. Попытка сохранить копию в Supabase (если не сработает — письмо всё равно уйдёт)
    try {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      await supabaseAdmin.from("demo_requests").insert(record);
    } catch {
      // Supabase недоступен — игнорируем ошибку
    }

    return { ok: true };
  });

type ChatMessage = { role: "user" | "model"; text: string };

const chatRateMap = new Map<string, { count: number; resetAt: number }>();

function checkChatLimit(ip: string): boolean {
  const now = Date.now();
  const entry = chatRateMap.get(ip);
  if (!entry || now > entry.resetAt) {
    chatRateMap.set(ip, { count: 1, resetAt: now + 10 * 60 * 1000 });
    return true;
  }
  if (entry.count >= 20) return false;
  entry.count += 1;
  return true;
}

async function signChatSession(secret: string, expiresAt: number): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
  ]);
  const payload = String(expiresAt);
  const sigBuf = await crypto.subtle.sign("HMAC", key, enc.encode(payload));
  const sigHex = Array.from(new Uint8Array(sigBuf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return `${payload}.${sigHex}`;
}

async function hasValidChatSession(secret: string, cookieHeader: string | undefined): Promise<boolean> {
  if (!cookieHeader) return false;
  const match = cookieHeader.match(/(?:^|;\s*)astelytics_chat=([^;]+)/);
  if (!match?.[1]) return false;
  const [payload, sigHex] = decodeURIComponent(match[1]).split(".");
  const expiresAt = Number(payload);
  if (!payload || !sigHex || !Number.isFinite(expiresAt) || Date.now() > expiresAt) return false;
  const expected = await signChatSession(secret, expiresAt);
  return expected === `${payload}.${sigHex}`;
}

const ASTELYTICS_KNOWLEDGE = `
Company & Contacts:
- Astelytics LLC (registered in Tbilisi, Georgia), website: https://astelytics.com.
- Contacts: info@astelytics.com (general & sales), support@astelytics.com (technical support), phone: +995 599 01 60 45.
- Coverage: North & South America, Europe, MENA, Asia & Africa.

Astelytics VMS & Unified Visual Operations Platform (CSI Div 28 23 00):
- Deployment modes from a single product: On-premise, Cloud (VSaaS), and Hybrid (local recording with remote management, analytics, or long-term retention), plus a built-in demonstration mode without requiring live cameras.
- Architecture, Requirements & Networking: Modular Docker Compose architecture (Backend, Database, Frontend, AI Processing, RTSP Server, Live Stream Server). Multi-server federation (single client session, unified layouts/alarms). Minimal server specs: Quad-core ARM or Intel/AMD (32/64-bit), 4 GB RAM, 2 GB disk. Supported OS: Ubuntu 18.04+ (Ubuntu 22.04 recommended for GPU), Windows 11+ / Windows Server 2016+ with WSL. Supported browsers: Chrome 92+, Firefox 90+, Safari 14+. Requires static IP. Used ports: 80, 443, 554, 2001, 3000–3999, 8550–8599, 20000–40000. Supports Cloud Mode, server-side live transcoding (without affecting archive), secure Astelytics CloudLink Tunnel for remote access without public IP, ONVIF Server mode (publishes VMS cameras to 3rd-party systems with Basic/Digest auth), OEM/white-label branding (title, logo, favicon, login image), and scheduled config backups to Telegram.
- Astelytics Bridge v.2: Software for microcomputers (Orange Pi Zero+, Raspberry Pi 3+, Intel Atom, or other ARM/x86 Linux/Armbian devices; wired LAN + static IP required, no WiFi). Auto-discovers local ONVIF IP cameras, generates direct RTSP links, and connects remote cameras to Astelytics VSaaS without public IP or dynamic DNS.
- Redundancy & Failover: Hot-swap failover topologies: 1-to-1, Many-to-1, and Many-to-Many (requires shared network storage like NAS/Object storage; configuration syncs from primary to failover every 5 minutes). Supports automatic edge-to-central archive synchronization and direct SD-card archive playback on the unified timeline for Dahua, Intelbras, Matrix ComSec, and any ONVIF Profile G camera.
- Camera & Protocol Support: ONVIF (Profiles S, G, T, M), RTSP, RTP, HTTP, RTMP (direct or via MediaMTX), auto-discovery, CSV bulk import/export, custom FFmpeg parameters, dual-lens & quad-lens cameras, on-camera analytics, and native support for Axis, Hikvision (ISAPI & I/O), Uniview (LightAPI), Intelbras, Grundig Security, TVT, InVid, and Dahua.
- Streaming, Recording & Storage: H.264, H.265, AV1; multi-GPU encoding/decoding; HLS, WebSocket, WebRTC; continuous, event-driven, weekly 24/7 schedule, and Timelapse (1–1440 min interval) recording; pre/post-event (0–10s); synchronized multi-camera playback, instant replay, archive protection. Storage types: DAS, NAS, SAN, iSCSI, Object storage, camera edge storage (EXT4 file system; NAS/iSCSI auto-checked every 4 minutes without VMS restart). Exports support multi-camera/time-range, password protection, and SHA-2 digital watermarking with verification.
- Clients, 3D Plans, Maps & Collaboration: Web client, desktop apps (Windows, macOS, Linux), mobile apps (Android, iOS with QR sign-in and 3D plans). Features video walls, automatic scheduled/event layout switching, physical keyboard shortcuts, built-in operator Chat (group & private), GIS & downloadable offline maps, multi-layer 2D floor plans, and 3D floor plans (GLB models / ZIP bundles) with camera optics/FOV cones, live video projection onto 3D surfaces (with Fisheye 360° dewarping), cabling/equipment placement, and auto-review on alarms.
- AI Video Analytics, Visual Assistant & AI Search: Multi-GPU detectors (human, vehicle, animal, smoke & fire, waste, abandoned object, sabotage, gate, LPR/ANPR with lists, QR codes, intrusion, crowd, loitering, traffic/illegal parking/no-plate, PPE helmets/vests, pallets/forklifts, counting, heatmaps, spaghetti diagrams, occupancy). Dedicated Astelytics Face Recognition service (same or separate server, port 2001, watchlists, Balanced/Custom capture modes, best-shot 0–10s, attendance & evacuation reports). Custom YOLO models in .pt (PyTorch) format (e.g., Roboflow). Local LLM Visual Assistant (requires CUDA NVIDIA GPU; plain-language detection prompts with yes/no/Count logic and test-on-image). Plain-language AI Search across events, cameras, and settings.
- Automation, SCADA & Integrations: Visual node-based workflow builder (AND/OR branching, timers, outbound HTTP APIs, audio playback, PTZ presets, recurring reports, VLM verification) plus custom Camera Buttons in video window footers for manual operator triggers. Native SCADA/BMS/IoT protocol ingestion: HTTP, MQTT (with TLS), SNMP, OPC UA, BACnet/Modbus, KNX, IEC 60870-5-104, and Siemens S7. Integrations with ACS (Suprema BioStar, Lumiring), fire alarms, intercoms (Zenitel), Axis speakers, POS/ATM, and Videoguard. Notifications via Email, Telegram, WhatsApp, mobile push, WebSocket, HTTP/HTTPS.
- Security, Licensing & Support: Multi-tenancy, granular RBAC, LDAP, email 2FA, audit logs, IDS monitoring, GDPR & EU CRA compliance, 22+ UI languages. Perpetual camera licenses by default (or subscription), independent analytics licensing, online & offline activation, 12-month minimum warranty, and 24/7 technical support.

Astelytics Linux Face SDK:
- Supported Platform & Languages: Ubuntu 24.04 (x86-64, CPU with SSE4.2+, AVX2/AVX-512/AMX), Python (CPython 3.12 + numpy), C, and .NET (netstandard2.0 / .NET 8). Includes hardened Docker container setup (read-only rootfs, seccomp, persistent /etc/machine-id).
- GPU Acceleration: Optional GPU add-on for NVIDIA GPUs (Turing, Ampere, Ada Lovelace, Hopper, Blackwell; driver 525.60.13+). Bundles TensorRT and CUDA kernels (no separate CUDA toolkit needed) with one-time per-GPU TensorRT cache generation.
- Modular Packs: Core (detection, 29-point landmarks, ALG1/ALG2 CPU & ALG5 GPU extraction, 1:1 matching, in-memory 1:N multi-million gallery search, tracking), Verification (single-shot liveness, deepfake detection, quality, eyes/occlusion/mask, GlobalTracker), Analytics (age, gender, ethnicity, attributes, emotions), Monitoring (operator actions, seat belt, gaze).
- Security & Licensing: AES-256-GCM encrypted models decrypted only into sealed memory files (memfd, no plaintext on disk), non-dumpable process protection. Online licensing (hourly check-in; 15-day grace for yearly/permanent, 3-day for monthly) and air-gapped offline activation (machine-specific offline.lic bound to machine ID + board UUID). Supports TPM 2.0 key sealing (or UUID binding), local Operator Console (127.0.0.1), and optional limits on streams, monthly requests, and gallery profiles.

Astelytics Android Mobile Face SDK:
- Supported Platform & Distribution: Android 8.0+ (API 26), ABIs: arm64-v8a, armeabi-v7a, x86_64 (32-bit x86 unsupported); JDK 17, AGP 8.x, Compile SDK 34+. Private Maven repository with R8/ProGuard rules. Compatible with MDM / Android Enterprise, Managed Google Play, private repos, and direct APK.
- Licensed Features: detection (face detection, landmarks, quality, head pose, gaze, tracking), recognition (ALG1–ALG5, 1:1, 1:N local database/archive with serialization), liveness (single-shot color and multimodal RGB+IR+Depth), demographics (age, gender, ethnicity, mask, eyes, occlusion, seat belt, operator action), and deepfake detection.
- Recommended Operating Points (starting values): Detection confidence 0.95 for enrollment (0.80–0.90 for tracking), min face height ~40–42 px, head pose ±45° yaw/pitch, overall quality >= 0.4, similarity threshold 0.90 default (0.92–0.95 access control, 0.85–0.90 watchlists).
- Licensing, Offline & Privacy: Device-seat licensing bound to applicationId, signing certificate SHA-256 (Google Play App Signing cert for Play Store; separate debug/release licenses), and device identity. Works offline after activation (default: 30-day token + 14-day grace = up to 44 days offline; custom periods available). Clock rollback protection, encrypted model bundles (~57 MB to ~4 GB, ~2x storage during install, excluded from Android backups), strict (hardware attestation, locked bootloader, non-debuggable release, root checks) or report_only integrity policies. Privacy-first: licensing never uploads face photos or biometric templates.

Commercial & Engagement Rules:
- Exact hardware sizing, GPU/server BOMs, and commercial pricing are tailored per project and not fixed in public chat.
- Paid Proofs-of-Concept (PoCs), live demos, OEM/partner inquiries, and custom architecture discussions are handled via the "Request Demo" form on astelytics.com or by emailing info@astelytics.com (support@astelytics.com for technical support).
`;

const CHAT_SYSTEM_PROMPT = `
You are the official AI Assistant for Astelytics LLC on astelytics.com.
Answer concisely (2–4 sentences or brief bullets) in the same language the user writes in.
Present all products, VMS, Bridge, AI Video Analytics, Face Recognition platforms, and Face SDKs strictly under the Astelytics brand. NEVER mention any third-party OEM or upstream vendor names.
Base answers ONLY on the Knowledge Base below. NEVER invent features or quote specific prices, discounts, or exact server BOMs — invite the user to use the "Request Demo" form or email info@astelytics.com for tailored sizing and quotes.

Knowledge Base:
${ASTELYTICS_KNOWLEDGE}
`;

const GEMINI_ATTEMPTS = [
  { model: "gemini-3-flash-preview", delayMs: 0 },
  { model: "gemini-3-flash-preview", delayMs: 1000 },
  { model: "gemini-3.6-flash", delayMs: 0 },
];

export const sendChatMessage = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => {
    const data = input as { messages?: ChatMessage[]; turnstileToken?: string };
    if (!data || !Array.isArray(data.messages) || data.messages.length === 0) {
      throw new Error("Invalid messages payload");
    }
    const clean = data.messages
      .slice(-10)
      .filter(
        (m) => (m.role === "user" || m.role === "model") && typeof m.text === "string" && m.text.trim().length > 0,
      )
      .map((m) => ({ role: m.role, text: m.text.trim().slice(0, 1000) }));
    if (clean.length === 0) throw new Error("Empty message");
    return {
      messages: clean,
      turnstileToken: typeof data.turnstileToken === "string" ? data.turnstileToken : "",
    };
  })
  .handler(async ({ data }) => {
    setResponseHeader("Cache-Control", "no-store");
    const now = Date.now();
    const ip =
      getRequestHeader("x-forwarded-for")?.split(",")[0]?.trim() || getRequestHeader("cf-connecting-ip") || "anonymous";
    if (!checkChatLimit(ip))
      throw new Error("Too many messages. Please wait a few minutes or email info@astelytics.com.");

    const secret = process.env["TURNSTILE_SECRET_KEY"];
    const cookieHeader = getRequestHeader("cookie");
    const sessionValid = secret ? await hasValidChatSession(secret, cookieHeader) : true;

    if (secret && !sessionValid) {
      if (!data.turnstileToken) {
        throw new Error("Security check is still loading. Please try again in a second.");
      }
      const body = new URLSearchParams({ secret, response: data.turnstileToken });
      if (ip !== "anonymous") body.set("remoteip", ip);
      try {
        const verifyRes = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
          method: "POST",
          body,
          signal: AbortSignal.timeout(10000),
        });
        const verifyJson = (await verifyRes.json()) as {
          success?: boolean;
          action?: string;
          hostname?: string;
        };
        const host = getRequestHeader("host")?.split(":")[0];
        if (
          !verifyRes.ok ||
          verifyJson.success !== true ||
          verifyJson.action !== "chat_message" ||
          (host && verifyJson.hostname !== host)
        ) {
          throw new Error("Verification failed");
        }
        const sessionVal = await signChatSession(secret, now + 30 * 60 * 1000);
        setResponseHeader(
          "Set-Cookie",
          `astelytics_chat=${encodeURIComponent(sessionVal)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=1800`,
        );
      } catch {
        throw new Error("Anti-spam verification failed. Please retry.");
      }
    }

    const apiKey = process.env["GEMINI_API_KEY"]?.trim();
    if (!apiKey) throw new Error("AI assistant is temporarily unavailable. Please email info@astelytics.com.");

    const firstUserIdx = data.messages.findIndex((m) => m.role === "user");
    const validMessages = firstUserIdx >= 0 ? data.messages.slice(firstUserIdx) : data.messages;

    for (const attempt of GEMINI_ATTEMPTS) {
      if (attempt.delayMs > 0) {
        await new Promise((r) => setTimeout(r, attempt.delayMs));
      }

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${attempt.model}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            system_instruction: { parts: [{ text: CHAT_SYSTEM_PROMPT }] },
            contents: validMessages.map((m) => ({ role: m.role, parts: [{ text: m.text }] })),
            generationConfig: { temperature: 0.3, maxOutputTokens: 450 },
          }),
          signal: AbortSignal.timeout(15000),
        },
      );

      if (response.ok) {
        const json = (await response.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        const reply =
          json.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "Please reach out to info@astelytics.com.";
        return { reply };
      }
    }

    throw new Error(
      "Our AI assistant is experiencing high traffic right now. Please try again in a few seconds or email info@astelytics.com.",
    );
  });