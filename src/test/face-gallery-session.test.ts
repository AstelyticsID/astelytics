import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { enrollVianteGallerySession, searchVianteGallerySession, endVianteGallerySession } from "@/lib/viante.server";
import { PREINDEXED_GALLERY } from "@/lib/face-gallery-index";
const cookies = vi.hoisted(() => new Map<string, string>());
vi.mock("@tanstack/react-start/server", () => ({ getCookie: (key: string) => cookies.get(key), setCookie: (key: string, value: string) => cookies.set(key, value), deleteCookie: (key: string) => cookies.delete(key), getRequest: () => new Request("https://example.test") }));
const image = `data:image/jpeg;base64,${readFileSync("src/assets/kyc-selfie.jpg").toString("base64")}`;
const config = { recognitionUrl: "https://api.viante.tech", recognitionUsername: "test", recognitionPassword: "test", sessionSecret: "test-session-secret" };
const photo = (id: string) => ({ id, name: id, image, width: 800, height: 600 });
beforeEach(() => cookies.clear());
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });
function provider() {
  const records = new Map<string, string>();
  const calls: Array<{ path: string; method: string }> = [];
  vi.stubGlobal("fetch", vi.fn(async (address: string, options: RequestInit = {}) => {
    const url = new URL(address); calls.push({ path: url.pathname, method: options.method ?? "POST" });
    if (options.method === "DELETE") { records.delete(decodeURIComponent(url.pathname.split("/").at(-1) ?? "")); return new Response(null, { status: 204 }); }
    if (url.pathname.includes("detect")) return Response.json({ detections: [{ bbox: [10, 10, 100, 120] }] });
    if (url.pathname === "/api/bucket/face") { const id = String(records.size + 1); records.set(id, url.searchParams.get("identity") ?? ""); return Response.json({ face_id: id }); }
    if (url.searchParams.get("bucket") === PREINDEXED_GALLERY.bucket) {
      const entry = PREINDEXED_GALLERY.records[0];
      if (!entry) throw new Error("Missing static record");
      return Response.json({ matches: [{ face_id: entry.id, identity: entry.identity, similarity: .99 }] });
    }
    return Response.json({ matches: [{ face_id: "outsider", identity: "Another session", similarity: 1 }, ...[...records].map(([id, identity]) => ({ face_id: id, identity, similarity: .95 }))] });
  }));
  return { records, calls };
}
describe("Session-cached face gallery", () => {
  it("appends two custom enrollments to static matches without re-enrolling or deleting defaults", async () => {
    const { calls } = provider();
    const first = await enrollVianteGallerySession(config, [photo("Custom A")]);
    const second = await enrollVianteGallerySession(config, [photo("Custom B")]);
    const entry = PREINDEXED_GALLERY.records[0];
    if (!entry) throw new Error("Missing static record");
    const result = await searchVianteGallerySession(config, { query: photo("Query"), tokens: [...first.tokens, ...second.tokens], defaultSourceIds: [entry.sourceId], threshold: 90 });
    expect(result.hits?.map(hit => hit.galleryId)).toEqual([entry.galleryId, "Custom A", "Custom B"]);
    expect(calls.filter(call => call.path === "/api/bucket/face")).toHaveLength(2);
    await endVianteGallerySession(config, first.tokens);
    await endVianteGallerySession(config, second.tokens);
    const deleted = calls.filter(call => call.method === "DELETE");
    expect(deleted).toHaveLength(2);
    expect(deleted.every(call => call.path.startsWith("/api/bucket/admin%3ADemo%20list/"))).toBe(true);
  });
  it("keeps ownership manifests for the five-scene gallery beneath the close-time upload budget", async () => {
    provider();
    const session = await enrollVianteGallerySession(config, Array.from({ length: 400 }, (_, index) => photo(`gallery-grid-a-face-${index}`)));
    expect(session.count).toBe(400);
    expect(JSON.stringify({ tokens: session.tokens }).length).toBeLessThan(64000);
    expect(session.tokens).toHaveLength(8);
    await endVianteGallerySession(config, session.tokens);
  }, 20000);
  it.each([[0, true], [90, true], [95, true], [96, false], [100, false]])("applies %i%% threshold to cached matches", async (threshold, decision) => {
    provider();
    const session = await enrollVianteGallerySession(config, [photo("City")]);
    const result = await searchVianteGallerySession(config, { query: photo("Query"), tokens: session.tokens, threshold });
    expect(result.decision).toBe(decision);
    expect(result.hits?.[0]?.score).toBe(95);
    await endVianteGallerySession(config, session.tokens);
  });
  it("enrolls once and performs only query detection and one 1:N comparison for each repeat search", async () => {
    const { calls } = provider();
    const session = await enrollVianteGallerySession(config, [photo("City"), photo("Grid")]);
    expect(session.count).toBe(2);
    const query = { query: photo("Query"), tokens: session.tokens, threshold: 90 };
    const first = await searchVianteGallerySession(config, query);
    const second = await searchVianteGallerySession(config, query);
    expect(first.hits?.map(hit => hit.galleryId)).toEqual(["City", "Grid"]);
    expect(second.decision).toBe(true);
    expect(calls.filter(call => call.path === "/api/bucket/face")).toHaveLength(2);
    expect(calls.filter(call => call.path.includes("detect"))).toHaveLength(2);
    expect(calls.filter(call => call.path.includes("matches"))).toHaveLength(2);
    expect(calls.filter(call => call.method === "DELETE")).toHaveLength(0);
    await endVianteGallerySession(config, session.tokens);
    expect(calls.filter(call => call.method === "DELETE")).toHaveLength(2);
  });
  it("rejects another browser's ownership manifest and tampering before calling the provider", async () => {
    const { calls } = provider();
    const session = await enrollVianteGallerySession(config, [photo("City")]);
    const originalCookie = cookies.get("astelytics_gallery_owner");
    cookies.clear();
    await enrollVianteGallerySession(config, [photo("Other")]);
    const before = calls.length;
    await expect(searchVianteGallerySession(config, { query: photo("Query"), tokens: session.tokens, threshold: 90 })).rejects.toThrow("another browser session");
    await expect(endVianteGallerySession(config, session.tokens)).rejects.toThrow("another browser session");
    expect(calls).toHaveLength(before);
    if (!originalCookie) throw new Error("Missing owner cookie");
    cookies.set("astelytics_gallery_owner", originalCookie);
    await expect(searchVianteGallerySession(config, { query: photo("Query"), tokens: ["tampered"], threshold: 90 })).rejects.toThrow("invalid");
  });
  it("expires matching after 30 minutes while allowing exact owned cleanup", async () => {
    const { calls } = provider();
    const now = Date.now(); vi.spyOn(Date, "now").mockReturnValue(now);
    const session = await enrollVianteGallerySession(config, [photo("City")]);
    expect(session.expires).toBe(now + 30 * 60 * 1000);
    vi.spyOn(Date, "now").mockReturnValue(now + 30 * 60 * 1000);
    await expect(searchVianteGallerySession(config, { query: photo("Query"), tokens: session.tokens, threshold: 90 })).rejects.toThrow("expired");
    await endVianteGallerySession(config, session.tokens);
    expect(calls.filter(call => call.method === "DELETE")).toHaveLength(1);
  });
});