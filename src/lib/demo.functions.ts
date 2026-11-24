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
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("demo_requests").insert(record);
    if (error) throw new Error("Could not submit request");

    try {
      await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: "41a254a7-7a53-4f50-b249-09b2ac72726e",
          subject: "New Demo Request — Astelytics",
          from_name: "Astelytics Website",
          ...record,
        }),
        signal: AbortSignal.timeout(8000),
      });
    } catch {
      // Saved in Supabase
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

const ASTELYTICS_KNOWLEDGE = `
Company: Astelytics LLC (registered in Tbilisi, Georgia).
Website: https://astelytics.com
Contacts: General & Sales: info@astelytics.com | Support: support@astelytics.com | Phone: +995 599 01 60 45.
Coverage: North & South America, Europe, MENA, Asia & Africa.

Solutions:
1. Enterprise VMS & AI Video Analytics: real-time surveillance, video walls, failover architectures, Safe/Smart City analytics, ANPR/LPR (plate, make, model, color), Retail analytics (heatmaps, queues, footfall). Supports RTSP/ONVIF.
2. Facial Biometrics & Identity Verification: NIST-ranked facial recognition (1:1 and 1:N search), Mobile & Web SDK for eKYC/Banking with active/passive liveness and deepfake detection, Document OCR.

Deployment & Pricing: On-premise, private cloud, or hybrid. Hardware sizing and pricing are tailored per project. Paid PoCs and live demos available via Request Demo form or info@astelytics.com.
`;

const CHAT_SYSTEM_PROMPT = `
You are the official AI Assistant for Astelytics LLC on astelytics.com.
Answer concisely (2–4 sentences or brief bullets) in the same language the user writes in.
Base answers ONLY on the Knowledge Base below. NEVER invent features or quote specific prices, discounts, or exact server BOMs — invite the user to use the "Request Demo" form or email info@astelytics.com for tailored sizing and quotes.

Knowledge Base:
${ASTELYTICS_KNOWLEDGE}
`;

const GEMINI_MODELS = ["gemini-3-flash-preview", "gemini-3.6-flash"];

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
    const ip =
      getRequestHeader("x-forwarded-for")?.split(",")[0]?.trim() || getRequestHeader("cf-connecting-ip") || "anonymous";
    if (!checkChatLimit(ip))
      throw new Error("Too many messages. Please wait a few minutes or email info@astelytics.com.");

    const secret = process.env["TURNSTILE_SECRET_KEY"];
    if (secret) {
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
      } catch {
        throw new Error("Anti-spam verification failed. Please retry.");
      }
    }

    const apiKey = process.env["GEMINI_API_KEY"]?.trim();
    if (!apiKey) throw new Error("AI assistant is temporarily unavailable. Please email info@astelytics.com.");

    const firstUserIdx = data.messages.findIndex((m) => m.role === "user");
    const validMessages = firstUserIdx >= 0 ? data.messages.slice(firstUserIdx) : data.messages;

    let lastError = "Failed to get a response. Please try again or email info@astelytics.com.";

    for (const model of GEMINI_MODELS) {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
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

      const errBody = (await response.json().catch(() => null)) as { error?: { message?: string } } | null;
      lastError = `Gemini error (${response.status}): ${errBody?.error?.message || "Unknown error"}`;
    }

    throw new Error(lastError);
  });
