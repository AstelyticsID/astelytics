import { afterEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { prepareVianteGallery, searchVianteGallery } from "@/lib/viante.server";
import { searchGallerySchema, type GallerySearch } from "@/lib/face-gallery";
vi.mock("@tanstack/react-start/server", () => ({ getCookie: () => undefined, setCookie: vi.fn(), deleteCookie: vi.fn(), getRequest: () => new Request("https://example.test") }));
const image = `data:image/jpeg;base64,${readFileSync("src/assets/kyc-selfie.jpg").toString("base64")}`;
const config = { recognitionUrl: "https://api.viante.tech", recognitionUsername: "test", recognitionPassword: "test" };
const photo = (id: string) => ({ id, name: id, image, width: 800, height: 600 });
const data = (): GallerySearch => ({ consent: true, query: photo("query"), gallery: [photo("Alice"), photo("Bob")], threshold: 90 });
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
afterEach(() => vi.unstubAllGlobals());
function provider(failMatches = false, failEnrollment = false) {
  const identities = new Map<string, string>();
  const calls: Array<{ url: URL; method: string }> = [];
  vi.stubGlobal("fetch", vi.fn(async (address: string, options: RequestInit = {}) => {
    const url = new URL(address); calls.push({ url, method: options.method ?? "POST" });
    if (url.pathname.includes("detect")) return json({ detections: [{ bbox: [10, 10, 100, 120] }] });
    if (url.pathname === "/api/bucket/face") {
      if (failEnrollment && identities.size === 1) return json({ error: "Enrollment failed" }, 500);
      const id = String(identities.size + 1); identities.set(id, url.searchParams.get("identity") ?? ""); return json({ face_id: id });
    }
    if (url.pathname.endsWith("/list")) return json({ faces: [] });
    if (url.pathname.includes("matches")) return failMatches ? json({ error: "Search failed" }, 500) : json({ matches: [
      { face_id: "outsider", identity: "Other visitor", similarity: 1 },
      ...[...identities].map(([id, identity]) => ({ face_id: id, identity, similarity: id === "1" ? .95 : .6 })),
    ] });
    return new Response(null, { status: 204 });
  }));
  return { calls, identities };
}
describe("Single-query 1:N face gallery", () => {
  it("enrolls N photos and issues exactly one database match query, returning ranked owned IDs only", async () => {
    const { calls } = provider();
    const result = await searchVianteGallery(config, data());
    expect(calls.filter(call => call.url.pathname === "/api/bucket/face")).toHaveLength(2);
    expect(calls.filter(call => call.url.pathname.includes("matches"))).toHaveLength(1);
    const query = calls.find(call => call.url.pathname.includes("matches"));
    expect(query?.url.searchParams.get("bucket")).toBe("admin:Demo list");
    expect(query?.url.searchParams.get("threshold")).toBe("0");
    expect(result.hits?.map(hit => [hit.galleryId, hit.score])).toEqual([["Alice", 95], ["Bob", 60]]);
    expect(calls.filter(call => call.method === "DELETE").map(call => call.url.pathname).sort()).toEqual(["/api/bucket/admin%3ADemo%20list/1", "/api/bucket/admin%3ADemo%20list/2"]);
  });
  it.each([[0, true], [90, true], [95, true], [96, false], [100, false]])("evaluates the selected %i%% threshold without hiding lower-ranked candidates", async (threshold, expected) => {
    provider(); const result = await searchVianteGallery(config, { ...data(), threshold });
    expect(result.decision).toBe(expected); expect(result.hits).toHaveLength(2);
  });
  it("retains all 120 detected scene faces for enrollment crops", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => json({ detections: Array.from({ length: 120 }, () => ({ bbox: [10, 10, 100, 120] })) })));
    const result = await prepareVianteGallery(config, [photo("crowd")]);
    expect(result[0]?.boxes).toHaveLength(120);
    expect(result[0]?.boxes[0]).toEqual([.0125, 10 / 600, .125, .2]);
  });
  it("cleans every owned ID when matching fails", async () => {
    const { calls } = provider(true);
    await expect(searchVianteGallery(config, data())).rejects.toThrow("HTTP 500");
    expect(calls.filter(call => call.method === "DELETE")).toHaveLength(2);
  });
  it("waits for partial enrollment before cleaning owned IDs on enrollment failure", async () => {
    const { calls } = provider(false, true);
    await expect(searchVianteGallery(config, data())).rejects.toThrow("HTTP 500");
    expect(calls.filter(call => call.method === "DELETE")).toHaveLength(1);
    expect(calls.filter(call => call.url.pathname.includes("matches"))).toHaveLength(0);
  });
  it("requires consent and defaults to 90%, with a 0–100% integer range", () => {
    const { threshold: _threshold, ...input } = data();
    expect(searchGallerySchema.parse(input).threshold).toBe(90);
    expect(searchGallerySchema.safeParse({ ...input, consent: false }).success).toBe(false);
    expect(searchGallerySchema.safeParse({ ...input, threshold: 0 }).success).toBe(true);
    expect(searchGallerySchema.safeParse({ ...input, threshold: 100 }).success).toBe(true);
    expect(searchGallerySchema.safeParse({ ...input, threshold: 100.5 }).success).toBe(false);
    expect(searchGallerySchema.safeParse({ ...input, threshold: -1 }).success).toBe(false);
  });
  it("skips only explicit no-face responses while preserving valid scene detections", async () => {
    let count = 0;
    vi.stubGlobal("fetch", vi.fn(async () => ++count === 1 ? json({ msg: "no faces found" }, 400) : json({ detections: [{ bbox: [10, 10, 100, 120] }] })));
    const result = await prepareVianteGallery(config, [photo("empty"), photo("valid")]);
    expect(result[0]?.boxes).toEqual([]);
    expect(result[1]?.boxes).toHaveLength(1);
  });
  it("never treats authentication or other errors as an empty scene", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => json({ msg: "denied" }, 401)));
    await expect(prepareVianteGallery(config, [photo("scene")])).rejects.toThrow("HTTP 401");
  });
  it("reports unenrollable crops and searches remaining owned faces", async () => {
    const identities = new Map<string, string>(); let count = 0;
    vi.stubGlobal("fetch", vi.fn(async (address: string) => {
      const url = new URL(address);
      if (url.pathname.includes("detect")) return json({ detections: [{ bbox: [10, 10, 100, 120] }] });
      if (url.pathname === "/api/bucket/face") {
        if (++count === 1) return json({ msg: "no faces found" }, 400);
        identities.set("valid", url.searchParams.get("identity") ?? ""); return json({ face_id: "valid" });
      }
      if (url.pathname.endsWith("/list")) return json({ faces: [] });
      if (url.pathname.includes("matches")) return json({ matches: [{ face_id: "valid", identity: identities.get("valid"), similarity: .95 }] });
      return new Response(null, { status: 204 });
    }));
    const output = await searchVianteGallery(config, data());
    expect(output.hits).toHaveLength(1);
    expect(output.warning).toBeDefined();
    expect(output.hits?.[0]?.galleryId).toBe("Bob");
  });
});