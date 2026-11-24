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
      // Заявка уже сохранена в Supabase
    }

    return { ok: true };
  });
