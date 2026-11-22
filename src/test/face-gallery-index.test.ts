import { afterEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { PREINDEXED_GALLERY, preindexedRecords } from "@/lib/face-gallery-index";
import { cachedGallerySearchSchema } from "@/lib/face-gallery";
import { searchVianteGallerySession, authorizedTemporaryFace } from "@/lib/viante.server";
vi.mock("@tanstack/react-start/server", () => ({ getCookie: () => undefined, setCookie: vi.fn(), deleteCookie: vi.fn(), getRequest: () => new Request("https://example.test") }));
const image = `data:image/jpeg;base64,${readFileSync("src/assets/kyc-selfie.jpg").toString("base64")}`;
const query = { id: "query", name: "Query", image, width: 800, height: 600 };
const config = { recognitionUrl: "https://api.viante.tech", recognitionUsername: "test", recognitionPassword: "test" };
afterEach(() => vi.unstubAllGlobals());
describe("Pre-indexed default face gallery", () => {
  it("bundles real persistent IDs for all five default scenes", () => {
    expect(PREINDEXED_GALLERY.sources.map(source => source.name)).toEqual(["City Square", "Portrait Grid A", "Portrait Grid B", "Airport Terminal", "Dense Crowd"]);
    expect(PREINDEXED_GALLERY.records).toHaveLength(362);
    expect(new Set(PREINDEXED_GALLERY.records.map(record => record.id)).size).toBe(362);
    for (const source of PREINDEXED_GALLERY.sources) expect(preindexedRecords([source.id]).length).toBeGreaterThan(0);
    for (const record of PREINDEXED_GALLERY.records) expect(authorizedTemporaryFace(record.identity, record.id, record.id, "search")).toBe(false);
  });
  it("supports the first query without a session cookie, gallery enrollment or cleanup", async () => {
    const record = PREINDEXED_GALLERY.records[0];
    if (!record) throw new Error("Missing static record");
    const calls: string[] = [];
    vi.stubGlobal("fetch", vi.fn(async (address: string) => {
      const url = new URL(address); calls.push(url.pathname);
      if (url.pathname.includes("detect")) return Response.json({ detections: [{ bbox: [10, 10, 100, 120] }] });
      expect(url.searchParams.get("bucket")).toBe(PREINDEXED_GALLERY.bucket);
      return Response.json({ matches: [
        { face_id: "outsider", identity: "Other visitor", similarity: 1 },
        { face_id: record.id, identity: record.identity, similarity: .998 },
      ] });
    }));
    const result = await searchVianteGallerySession(config, { query, tokens: [], defaultSourceIds: [record.sourceId], threshold: 90 });
    expect(calls).toEqual(["/api/v1/detect", "/api/photo/matches"]);
    expect(result.hits).toHaveLength(1);
    expect(result.hits?.[0]?.galleryId).toBe(record.galleryId);
    expect(result.decision).toBe(true);
  });
  it("accepts only known static scene IDs and still requires consent", () => {
    expect(cachedGallerySearchSchema.safeParse({ query, tokens: [], defaultSourceIds: ["gallery-city"], consent: true, threshold: 90 }).success).toBe(true);
    expect(cachedGallerySearchSchema.safeParse({ query, tokens: [], defaultSourceIds: ["other-site"], consent: true }).success).toBe(false);
    expect(cachedGallerySearchSchema.safeParse({ query, tokens: [], defaultSourceIds: ["gallery-city"], consent: false }).success).toBe(false);
  });
});