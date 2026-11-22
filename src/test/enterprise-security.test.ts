import { describe, expect, it } from "vitest";
import { demoSchema, demoRecord, ignoreDemoSubmission } from "@/lib/demo-schema";
import { clientIp, FACE_RESPONSE_LIMIT, readLimitedResponse } from "@/lib/request-security";
import { createContactRateLimiter } from "@/lib/contact-rate-limit";

const now = 1795259400000;
const request = { full_name: "Alex Morgan", email: "alex@example.com", company: "Test Enterprise", region: "Europe", message: "SDK evaluation", consent: true, website_url: "", started_at: now - 2500 };

describe("Enterprise inquiry safeguards", () => {
  it("permits exactly three submissions per IP per ten minutes", () => {
    const limit = createContactRateLimiter();
    expect(limit("203.0.113.1", now).allowed).toBe(true);
    expect(limit("203.0.113.1", now + 1).allowed).toBe(true);
    expect(limit("203.0.113.1", now + 2).allowed).toBe(true);
    expect(limit("203.0.113.1", now + 599999).allowed).toBe(false);
    expect(limit("203.0.113.1", now + 600000).allowed).toBe(true);
  });
  it("keeps different IP quotas independent", () => {
    const limit = createContactRateLimiter();
    for (let i = 0; i < 3; i++) limit("203.0.113.1", now);
    expect(limit("203.0.113.1", now).allowed).toBe(false);
    expect(limit("203.0.113.2", now).allowed).toBe(true);
  });
  it("requires explicit privacy consent on the shared client/server schema", () => {
    expect(demoSchema.safeParse({ ...request, consent: false }).success).toBe(false);
    const { consent: _consent, ...withoutConsent } = request;
    expect(demoSchema.safeParse(withoutConsent).success).toBe(false);
    expect(demoSchema.safeParse(request).success).toBe(true);
  });
  it("silently ignores a filled website_url honeypot", () => {
    expect(ignoreDemoSubmission({ ...request, website_url: "https://spam.example" }, now)).toBe(true);
    expect(ignoreDemoSubmission(request, now)).toBe(false);
  });
  it("ignores submissions below 2500ms but accepts the boundary", () => {
    expect(ignoreDemoSubmission({ ...request, started_at: now - 2499 }, now)).toBe(true);
    expect(ignoreDemoSubmission(request, now)).toBe(false);
    expect(ignoreDemoSubmission({ ...request, started_at: now + 1 }, now)).toBe(true);
  });
  it("saves a dated consent record without persisting anti-spam fields or tokens", () => {
    const data = demoRecord(demoSchema.parse({ ...request, turnstile_token: "not-a-real-token" }), now);
    expect(Object.keys(data)).toEqual(["full_name", "email", "company", "region", "message"]);
    expect(data.message).toContain(`Privacy consent: accepted ${new Date(now).toISOString()}`);
    expect(data.message).not.toContain("not-a-real-token");
  });
});

describe("Proxy safeguards", () => {
  const header = (values: Record<string, string>) => (name: string) => values[name];
  it("prefers cf-connecting-ip over forwarded and real IP headers", () => {
    expect(clientIp(header({ "cf-connecting-ip": "203.0.113.1", "x-forwarded-for": "203.0.113.2, 203.0.113.3", "x-real-ip": "203.0.113.4" }), "sandbox")).toBe("203.0.113.1");
  });
  it("uses only the first x-forwarded-for address when Cloudflare IP is absent", () => {
    expect(clientIp(header({ "x-forwarded-for": " 203.0.113.2, 203.0.113.3", "x-real-ip": "203.0.113.4" }), "sandbox")).toBe("203.0.113.2");
  });
  it("falls back to x-real-ip, then the endpoint-specific fallback", () => {
    expect(clientIp(header({ "x-real-ip": "203.0.113.4" }), "sandbox")).toBe("203.0.113.4");
    expect(clientIp(header({}), "sandbox")).toBe("sandbox");
    expect(clientIp(header({}), "contact")).toBe("contact");
  });
  it("allows valid responses up to the requested 2000000-byte cap", async () => {
    expect(FACE_RESPONSE_LIMIT).toBe(2000000);
    const text = "x".repeat(2000000);
    expect(await readLimitedResponse(new Response(text))).toHaveLength(2000000);
  });
  it("rejects oversized streaming responses even without content-length", async () => {
    await expect(readLimitedResponse(new Response("x".repeat(2000001)))).rejects.toThrow("Response too large");
  });
  it("enforces bytes rather than UTF-16 character count", async () => {
    await expect(readLimitedResponse(new Response("é".repeat(1000001)))).rejects.toThrow("Response too large");
  });
});