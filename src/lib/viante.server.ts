import { z } from "zod";
import { getCookie, setCookie, deleteCookie, getRequest } from "@tanstack/react-start/server";
import { readLimitedResponse, FACE_LARGE_RESPONSE_LIMIT } from "@/lib/request-security";
import { decodePhoto, normalizedBox, VIANTE_GALLERY, RECOGNITION_THRESHOLD, visibleMatches, whitelistedAttributes, type Box, type Detection, type Match, type VianteRequest } from "@/lib/viante";
import { faceVerdict, type FaceResult } from "@/lib/face-sandbox";
import type { GalleryPhoto, GallerySearch } from "@/lib/face-gallery";
import { PREINDEXED_GALLERY, preindexedRecords } from "@/lib/face-gallery-index";

export type VianteConfig = { recognitionUrl?: string | undefined; recognitionUsername?: string | undefined; recognitionPassword?: string | undefined; livenessUrl?: string | undefined; livenessUsername?: string | undefined; livenessPassword?: string | undefined; sessionSecret?: string | undefined };
export class VianteError extends Error {
  constructor(public code: string, message: string) { super(message); }
}
const SESSION_COOKIE = "astelytics_face_session";
const sessionSchema = z.object({ faceId: z.string().min(1).max(200), identity: z.string().regex(/^astwebcam_\d+_[a-f0-9-]+$/), expires: z.number() });
type Session = z.infer<typeof sessionSchema>;
const record = z.record(z.string(), z.unknown());
// Dense crowds include edge faces whose boxes start slightly outside the frame; clamp instead of rejecting.
export function box(input: unknown): Box {
  const raw: Record<string, unknown> = Array.isArray(input) ? { x: input[0], y: input[1], w: input[2], h: input[3] } : record.parse(input);
  const num = (value: unknown) => typeof value === "number" && Number.isFinite(value) ? value : NaN;
  let x = num(raw["x"] ?? raw["left"]), y = num(raw["y"] ?? raw["top"]), w = num(raw["w"] ?? raw["width"]), h = num(raw["h"] ?? raw["height"]);
  if (![x,y,w,h].every(Number.isFinite) || w <= 0 || h <= 0) throw new VianteError("UNSUPPORTED_RESPONSE", `Detection bbox could not be parsed: ${JSON.stringify(input).slice(0,200)}`);
  if (x < 0) { w += x; x = 0; } if (y < 0) { h += y; y = 0; }
  return [x, y, Math.max(w, 1), Math.max(h, 1)];
}
function values(input: unknown, key: string): unknown[] {
  const data = record.parse(input);
  const list = data[key];
  if (!Array.isArray(list)) throw new VianteError("UNSUPPORTED_RESPONSE", `Response field "${key}" is missing or not an array. Keys: ${Object.keys(data).join(", ").slice(0,200)}`);
  return list;
}
export function parseDetection(input: unknown): Detection[] {
  const data = record.parse(input);
  const list = Array.isArray(data["detections"]) ? data["detections"] : values(data, "faces");
  // Skip individual malformed faces rather than failing the whole crowd; optional fields are ignored.
  const detections: Detection[] = [];
  for (const value of list) {
    try {
      const item = record.parse(value);
      const score = item["score"] ?? item["confidence"];
      detections.push({ box: box(item["bbox"] ?? item["box"]), ...(typeof score === "number" ? { score } : {}) });
    } catch { /* tolerate a single unusable entry */ }
  }
  if (list.length && !detections.length) throw new VianteError("UNSUPPORTED_RESPONSE", `None of the ${list.length} detections had a readable bbox. First entry: ${JSON.stringify(list[0]).slice(0,200)}`);
  return detections;
}
function matchValues(input: unknown): unknown[] {
  const data = record.parse(input);
  if (Array.isArray(data["matches"])) return values(data, "matches");
  const faces = values(data, "faces");
  const matches = faces.flatMap(value => values(record.parse(value), "bucket_matches"));
  return matches;
}
export function parseMatches(input: unknown): Match[] {
  return matchValues(input).map(value => {
    const item = record.parse(value);
    const id = z.union([z.string(), z.number()]).parse(item["face_id"] ?? item["id"]);
    const identity = z.string().max(200).parse(item["identity"]);
    const similarity = z.number().min(0).max(1).parse(item["similarity"]);
    return { id: String(id), identity, similarity };
  }).sort((a,b) => b.similarity - a.similarity);
}
export function parseAttributes(input: unknown) {
  const data = record.parse(input);
  const source = Array.isArray(data["faces"]) ? data["faces"] : data["detections"];
  if (!Array.isArray(source) || source.length > 2000) throw new VianteError("UNSUPPORTED_RESPONSE", "The attributes response has no faces/detections array.");
  return source.map(value => {
    const face = record.parse(value);
    return { box: box(face["bbox"]), attributes: whitelistedAttributes(record.parse(face["features"])) };
  });
}
function credentials(config: VianteConfig, live: boolean) {
  const base = live ? config.livenessUrl : config.recognitionUrl;
  const username = live ? config.livenessUsername : config.recognitionUsername;
  const password = live ? config.livenessPassword : config.recognitionPassword;
  if (!base || !username || !password) throw new VianteError("NOT_CONFIGURED", "This service is not configured yet.");
  let url: URL;
  try { url = new URL(base); } catch { throw new VianteError("CONFIGURATION", "The service address needs configuration."); }
  if (url.origin !== (live ? "https://liveness.viante.tech" : "https://api.viante.tech") || url.username || url.password || (url.pathname !== "/" && url.pathname !== "")) throw new VianteError("CONFIGURATION", "The service address needs configuration.");
  const bytes = new TextEncoder().encode(`${username}:${password}`);
  return { base: url.origin, authorization: `Basic ${btoa(String.fromCharCode(...bytes))}` };
}
async function request(config: VianteConfig, path: string, options: { method?: string; image?: Blob; live?: boolean; multipart?: boolean; empty?: boolean } = {}) {
  const { base, authorization } = credentials(config, Boolean(options.live));
  const headers = new Headers({ Authorization: authorization, Accept: "application/json" });
  let body: Blob | FormData | undefined = options.image;
  if (options.multipart && options.image) { const form = new FormData(); form.set("file", options.image, options.image.type === "image/png" ? "frame.png" : "frame.jpg"); body = form; }
  else if (options.image) headers.set("Content-Type", options.image.type);
  try {
    const response = await fetch(`${base}${path}`, { method: options.method ?? "POST", headers, ...(body ? { body } : {}), signal: AbortSignal.timeout(20000), redirect: "manual" });
    if (response.status === 401 || response.status === 403) throw new VianteError("AUTHENTICATION", `HTTP ${response.status} · The service rejected authentication. Please contact the demo administrator.`);
    if (response.status === 429) throw new VianteError("RATE_LIMITED", "HTTP 429 · The service is busy. Please wait before retrying.");
    if (response.status === 404 && options.method === "DELETE" && options.empty) { await response.body?.cancel(); return null; }
    if (response.status === 422 && options.live) throw new VianteError("NO_FACE", "HTTP 422 · No face was found. Position your face clearly and retry.");
    if (!response.ok) {
      let detail = ""; try { detail = (await readLimitedResponse(response, 4000)).trim().slice(0, 300); } catch { await response.body?.cancel().catch(() => {}); }
      throw new VianteError("SERVICE_ERROR", `HTTP ${response.status}${detail ? ` · ${detail}` : " · The service could not complete this check."}`);
    }
    if (options.empty || response.status === 204) { await response.body?.cancel(); return null; }
    const text = await readLimitedResponse(response, FACE_LARGE_RESPONSE_LIMIT);
    try { return JSON.parse(text); }
    catch (error) { throw new VianteError("INVALID_JSON", `HTTP ${response.status} · Response was not valid JSON (${error instanceof Error ? error.message : "parse error"}): ${text.slice(0,200)}`); }
  } catch (error) {
    if (error instanceof VianteError) throw error;
    if (error && typeof error === "object" && "name" in error && (error["name"] === "TimeoutError" || error["name"] === "AbortError")) throw new VianteError("TIMEOUT", "The check timed out after 20 s. Please retry.");
    throw new VianteError("UNAVAILABLE", `Request to the face service failed: ${error instanceof Error ? error.message : String(error)}`);
  }
}
const query = (params: Record<string, string>) => new URLSearchParams(params).toString();
async function detect(config: VianteConfig, image: Blob) { return parseDetection(await request(config, "/api/v1/detect?type=face", { image })); }
async function singleFace(config: VianteConfig, image: Blob, selectLargest = false) {
  const faces = await detect(config, image);
  if (!faces.length) throw new VianteError("NO_FACE", "No face was detected in this image.");
  if (!selectLargest && faces.length !== 1) throw new VianteError("MULTIPLE_FACES", "Use an image containing exactly one face.");
  const first = selectLargest
    ? faces.reduce((largest, face) => face.box[2] * face.box[3] > largest.box[2] * largest.box[3] ? face : largest)
    : faces[0];
  if (!first) throw new VianteError("NO_FACE", "No face was detected.");
  return first.box;
}
async function enroll(config: VianteConfig, bucket: string, identity: string, image: Blob) {
  try {
    const result = record.parse(await request(config, `/api/bucket/face?${query({ bucket_name: bucket, identity })}`, { image }));
    return String(z.union([z.string().min(1), z.number()]).parse(result["face_id"] ?? result["id"]));
  } catch (error) {
    // A timeout or malformed response may still have enrolled a face. Recover only our exact identity.
    if (bucket === VIANTE_GALLERY) {
      try {
        const list = await request(config, `/api/bucket/${encodeURIComponent(bucket)}/list?embedded_face=true`, { method: "GET" });
        const rows = Array.isArray(list) ? list : values(list, "faces");
        for (const entry of rows) {
          const row = record.parse(entry);
          if (row["identity"] !== identity) continue;
          const id = String(z.union([z.string().min(1), z.number()]).parse(row["face_id"] ?? row["id"]));
          await deleteOwnedFace(config, identity, id, identity.startsWith("astsearch_") ? "search" : "webcam");
        }
      } catch { throw new VianteError("CLEANUP_FAILED", "Enrollment cleanup could not be confirmed. Please contact the administrator before retrying."); }
    }
    throw error;
  }
}
async function photoMatches(config: VianteConfig, image: Blob, bucket: string, limit: string, live = false) {
  return parseMatches(await request(config, `/api/photo/matches?${query({ ...(live ? { type: "face" } : {}), threshold: "0", limit, bucket, camera: "none" })}`, { image }));
}
// Bounded concurrency waits for every operation before cleanup, including failed enrollments.
async function galleryMap<T, R>(items: T[], task: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = [];
  let cursor = 0;
  let failed = false;
  let failure: unknown;
  await Promise.all(Array.from({ length: Math.min(4, items.length) }, async () => {
    while (cursor < items.length && !failed) {
      const index = cursor++; const item = items[index]; if (item === undefined) return;
      try { results[index] = await task(item); }
      catch (error) { failed = true; failure = error; }
    }
  }));
  if (failed) throw failure;
  return results;
}
function providerFoundNoFace(error: unknown) {
  return error instanceof VianteError && (error.code === "NO_FACE" || (error.code === "SERVICE_ERROR" && /^HTTP (400|422) ·/.test(error.message) && /no faces? (found|detected)/i.test(error.message)));
}
export async function prepareVianteGallery(config: VianteConfig, sources: GalleryPhoto[]) {
  return galleryMap(sources, async source => {
    try { return { id: source.id, boxes: (await detect(config, decodePhoto(source.image))).map(face => normalizedBox(face.box, source)) }; }
    catch (error) {
      if (providerFoundNoFace(error)) return { id: source.id, boxes: [] };
      throw error;
    }
  });
}
export async function searchVianteGallery(config: VianteConfig, data: GallerySearch): Promise<FaceResult> {
  const queryPhoto = decodePhoto(data.query.image);
  const probeBox = normalizedBox(await singleFace(config, queryPhoto), data.query);
  const owned: Array<{ id: string; identity: string; photo: GalleryPhoto }> = [];
  let skipped = 0;
  try {
    await galleryMap(data.gallery, async photo => {
      const identity = `astsearch_${crypto.randomUUID()}`;
      try {
        const id = await enroll(config, VIANTE_GALLERY, identity, decodePhoto(photo.image));
        owned.push({ id, identity, photo });
      } catch (error) {
        if (providerFoundNoFace(error)) { skipped++; return; }
        if (error instanceof VianteError) throw new VianteError(error.code, `Gallery enrollment (${photo.name}): ${error.message}`);
        throw error;
      }
    });
    if (!owned.length) throw new VianteError("NO_FACE", "No gallery face could be enrolled. Add clearer portraits and retry.");
    // One query against the enrolled database, not N pairwise verification calls.
    const matches = await photoMatches(config, queryPhoto, VIANTE_GALLERY, "1000");
    const byId = new Map(owned.map(entry => [entry.id, entry]));
    const seen = new Set<string>();
    const ranked = matches.flatMap(match => {
      const entry = byId.get(match.id);
      if (!entry || entry.identity !== match.identity || seen.has(match.id)) return [];
      seen.add(match.id);
      return [{ id: match.id, galleryId: entry.photo.id, name: entry.photo.name, score: match.similarity * 100, camera: "", timestamp: "", enrolled: "This search only" }];
    });
    const similarity = ranked[0]?.score;
    return { probeBox, hits: ranked, ...(skipped ? { warning: `${skipped} gallery crops could not be enrolled because the provider found no face; ${owned.length} faces were searched.` } : {}), ...(similarity === undefined ? {} : { similarity }), decision: similarity !== undefined && faceVerdict(similarity, data.threshold) };
  } finally {
    const cleanup = await Promise.allSettled(owned.map(entry => deleteOwnedFace(config, entry.identity, entry.id, "search")));
    if (cleanup.some(result => result.status === "rejected")) throw new VianteError("CLEANUP_FAILED", "Gallery cleanup could not be confirmed. Please contact the administrator before retrying.");
  }
}
export function authorizedTemporaryFace(identity: string, requestedId: string, recordedId: string, kind: "search" | "webcam") {
  return Boolean(requestedId && requestedId === recordedId && (kind === "search" ? /^astsearch_[a-f0-9-]+$/ : /^astwebcam_\d+_[a-f0-9-]+$/).test(identity));
}
// IDs and identities originate exclusively from this server's enrollment, never client arguments.
async function deleteOwnedFace(config: VianteConfig, identity: string, faceId: string, kind: "search" | "webcam") {
  if (!authorizedTemporaryFace(identity, faceId, faceId, kind)) throw new VianteError("CLEANUP_DENIED", "Temporary cleanup was not authorized.");
  await request(config, `/api/bucket/${encodeURIComponent(VIANTE_GALLERY)}/${encodeURIComponent(faceId)}`, { method: "DELETE", empty: true });
}
function hits(matches: Match[], ownIdentity?: string): NonNullable<FaceResult["hits"]> {
  return visibleMatches(matches, ownIdentity).slice(0,5).map(item => ({ id: item.id, name: item.identity === ownIdentity ? "Your temporary reference" : item.identity, score: item.similarity * 100, camera: "", timestamp: "", enrolled: item.identity === ownIdentity ? "This check only" : "Shared demo gallery" }));
}
export async function analyzeViante(config: VianteConfig, data: VianteRequest): Promise<FaceResult> {
  const images = data.images.map(decodePhoto);
  const first = images[0]; const dimensions = data.dimensions[0];
  if (!first || !dimensions) throw new VianteError("INVALID_IMAGE", "Choose the required photo.");
  if (data.module === "FACE DETECTION") {
    const detections = await detect(config, first);
    const boxes = detections.map(item => normalizedBox(item.box, dimensions));
    const scores = detections.map(item => item.score).filter((score): score is number => typeof score === "number" && score >= 0 && score <= 1);
    return { faceCount: boxes.length, boxes, ...(scores.length ? { scores } : {}), ...(boxes[0] ? { box: boxes[0] } : {}) };
  }
  if (data.module === "FACE ATTRIBUTES") {
    const faces = parseAttributes(await request(config, "/api/photo/matches?type=face&bucket=none&camera=none", { image: first })).map(face => ({ ...face, box: normalizedBox(face.box, dimensions) }));
    return { faceCount: faces.length, faces, ...(faces[0] ? { box: faces[0].box, attributes: faces[0].attributes } : {}) };
  }
  if (data.module === "LIVENESS DETECTION") throw new VianteError("LIVE_FRAMES_REQUIRED", "Capture five sequential webcam frames for passive liveness.");
  if (data.module === "FACE RECOGNITION") throw new VianteError("SESSION_REQUIRED", "Start a webcam recognition session.");
  const second = images[1];
  if (data.module === "FACE SEARCH" && !second) {
    const probeBox = normalizedBox(await singleFace(config, first), dimensions);
    const matches = await photoMatches(config, first, VIANTE_GALLERY, "5");
    const similarity = visibleMatches(matches)[0]?.similarity;
    return { probeBox, hits: hits(matches), ...(similarity === undefined ? {} : { similarity: similarity * 100 }), decision: similarity !== undefined && faceVerdict(similarity * 100, data.threshold) };
  }
  if (!second) throw new VianteError("INVALID_IMAGE", "Choose reference and probe photos.");
  const secondDimensions = data.dimensions[1];
  if (!secondDimensions) throw new VianteError("INVALID_IMAGE", "Choose the required second photo.");
  const selectLargest = data.module === "FACE VERIFICATION";
  const referenceBox = normalizedBox(await singleFace(config, first, selectLargest), dimensions);
  const probeBox = normalizedBox(await singleFace(config, second, selectLargest), secondDimensions);
  if (data.module === "FACE VERIFICATION") {
    const bucket = `astverify_${crypto.randomUUID()}`;
    let matches: Match[] = [];
    try { await enroll(config, bucket, "temp_reference", first); matches = await photoMatches(config, second, bucket, "1"); }
    finally { try { await request(config, `/api/bucket/${encodeURIComponent(bucket)}`, { method: "DELETE", empty: true }); } catch { throw new VianteError("CLEANUP_FAILED", "Temporary verification cleanup could not be confirmed. Do not retry until the administrator checks it."); } }
    const similarity = matches[0]?.similarity;
    return { referenceBox, probeBox, ...(similarity === undefined ? {} : { similarity: similarity * 100 }), decision: similarity !== undefined && faceVerdict(similarity * 100, data.threshold) };
  }
  const identity = `astsearch_${crypto.randomUUID()}`;
  let faceId: string | undefined;
  let matches: Match[] = [];
  try { faceId = await enroll(config, VIANTE_GALLERY, identity, first); matches = await photoMatches(config, second, VIANTE_GALLERY, "5"); }
  finally { if (faceId) { try { await deleteOwnedFace(config, identity, faceId, "search"); } catch { throw new VianteError("CLEANUP_FAILED", "Temporary search cleanup could not be confirmed. Please contact the administrator."); } } }
  const similarity = visibleMatches(matches, identity)[0]?.similarity;
  return { referenceBox, probeBox, hits: hits(matches, identity), ...(similarity === undefined ? {} : { similarity: similarity * 100 }), decision: similarity !== undefined && faceVerdict(similarity * 100, data.threshold) };
}
async function cookieKey(secret: string | undefined) {
  if (!secret) throw new VianteError("NOT_CONFIGURED", "Session protection is not configured.");
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(secret));
  return crypto.subtle.importKey("raw", digest, "AES-GCM", false, ["encrypt", "decrypt"]);
}
// Provider embeddings remain enrolled; encrypted ownership manifests travel with the
// browser session rather than relying on an individual Worker's memory or cookie size.
const GALLERY_COOKIE = "astelytics_gallery_owner";
const galleryOwnerSchema = z.object({ owner: z.string().uuid() });
const galleryManifestSchema = z.object({
  owner: z.string().uuid(), expires: z.number(),
  records: z.array(z.object({ id: z.string().min(1).max(200), identity: z.string().regex(/^astsearch_[a-f0-9-]+$/), galleryId: z.string().max(80), name: z.string().max(80) })).min(1).max(50),
});
type GalleryManifest = z.infer<typeof galleryManifestSchema>;
async function sealGallery(config: VianteConfig, value: unknown) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const stream = new Response(JSON.stringify(value)).body;
  if (!stream) throw new VianteError("SESSION_INVALID", "Gallery session encoding failed.");
  const compressed = await new Response(stream.pipeThrough(new CompressionStream("gzip"))).arrayBuffer();
  const encrypted = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await cookieKey(config.sessionSecret), compressed));
  const bytes = new Uint8Array(iv.length + encrypted.length); bytes.set(iv); bytes.set(encrypted, iv.length);
  return btoa(Array.from(bytes, byte => String.fromCharCode(byte)).join(""));
}
async function openGallery(config: VianteConfig, token: string): Promise<unknown> {
  try {
    const bytes = Uint8Array.from(atob(token), char => char.charCodeAt(0));
    const value = await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes.slice(0,12) }, await cookieKey(config.sessionSecret), bytes.slice(12));
    const stream = new Response(value).body;
    if (!stream) throw new Error("Missing session data");
    const text = await new Response(stream.pipeThrough(new DecompressionStream("gzip"))).text();
    return JSON.parse(text);
  } catch { throw new VianteError("SESSION_INVALID", "The gallery session is invalid. Rebuild the gallery and retry."); }
}
async function galleryOwner(config: VianteConfig, create = false) {
  const cookie = getCookie(GALLERY_COOKIE);
  if (cookie) return galleryOwnerSchema.parse(await openGallery(config, cookie)).owner;
  if (!create) throw new VianteError("SESSION_REQUIRED", "Enroll the gallery for this session first.");
  const owner = crypto.randomUUID();
  setCookie(GALLERY_COOKIE, await sealGallery(config, { owner }), { httpOnly: true, secure: new URL(getRequest().url).protocol === "https:", sameSite: "strict", path: "/", maxAge: 86400 });
  return owner;
}
async function galleryManifests(config: VianteConfig, tokens: string[], allowExpired = false) {
  const owner = await galleryOwner(config);
  const manifests = await Promise.all(tokens.map(async token => galleryManifestSchema.parse(await openGallery(config, token))));
  if (manifests.some(manifest => manifest.owner !== owner)) throw new VianteError("SESSION_INVALID", "This gallery belongs to another browser session.");
  if (!allowExpired && manifests.some(manifest => manifest.expires <= Date.now())) throw new VianteError("SESSION_EXPIRED", "The gallery cache expired. Rebuild the gallery and retry.");
  return manifests;
}
async function cleanupGalleryRecords(config: VianteConfig, records: GalleryManifest["records"]) {
  const results = await Promise.allSettled(records.map(entry => deleteOwnedFace(config, entry.identity, entry.id, "search")));
  if (results.some(result => result.status === "rejected")) throw new VianteError("CLEANUP_FAILED", "Gallery session cleanup could not be confirmed. Please retry cleanup before enrolling again.");
}
export async function enrollVianteGallerySession(config: VianteConfig, gallery: GalleryPhoto[]) {
  const owner = await galleryOwner(config, true);
  const records: GalleryManifest["records"] = [];
  let skipped = 0;
  try {
    await galleryMap(gallery, async photo => {
      const identity = `astsearch_${crypto.randomUUID()}`;
      try {
        const id = await enroll(config, VIANTE_GALLERY, identity, decodePhoto(photo.image));
        records.push({ id, identity, galleryId: photo.id, name: photo.name });
      } catch (error) { if (providerFoundNoFace(error)) { skipped++; return; } throw error; }
    });
    if (!records.length) throw new VianteError("NO_FACE", "No gallery face could be enrolled. Add clearer portraits and retry.");
    const expires = Date.now() + 30 * 60 * 1000;
    const tokens: string[] = [];
    for (let index = 0; index < records.length; index += 50) tokens.push(await sealGallery(config, { owner, expires, records: records.slice(index, index + 50) }));
    return { tokens, count: records.length, skipped, expires };
  } catch (error) { await cleanupGalleryRecords(config, records); throw error; }
}
export async function searchVianteGallerySession(config: VianteConfig, data: { query: GalleryPhoto; tokens: string[]; threshold: number; defaultSourceIds?: string[] }): Promise<FaceResult> {
  const manifests = data.tokens.length ? await galleryManifests(config, data.tokens) : [];
  const records = manifests.flatMap(manifest => manifest.records);
  const defaults = preindexedRecords(data.defaultSourceIds ?? []);
  if (!records.length && !defaults.length) throw new VianteError("NO_FACE", "Select a pre-indexed scene or add a gallery photo first.");
  const queryPhoto = decodePhoto(data.query.image);
  const probeBox = normalizedBox(await singleFace(config, queryPhoto), data.query);
  const [defaultMatches, customMatches] = await Promise.all([
    defaults.length ? photoMatches(config, queryPhoto, PREINDEXED_GALLERY.bucket, "1000") : Promise.resolve([]),
    records.length ? photoMatches(config, queryPhoto, VIANTE_GALLERY, "1000") : Promise.resolve([]),
  ]);
  const matches = [...defaultMatches, ...customMatches].sort((a,b) => b.similarity - a.similarity);
  const byId = new Map([...defaults, ...records].map(entry => [entry.id, entry]));
  const seen = new Set<string>();
  const ranked = matches.flatMap(match => {
    const entry = byId.get(match.id);
    if (!entry || entry.identity !== match.identity || seen.has(match.id)) return [];
    seen.add(match.id);
    return [{ id: match.id, galleryId: entry.galleryId, name: entry.name, score: match.similarity * 100, camera: "", timestamp: "", enrolled: "sourceId" in entry ? "Pre-indexed demonstration database" : "Cached in this session" }];
  });
  const similarity = ranked[0]?.score;
  return { probeBox, hits: ranked, ...(similarity === undefined ? {} : { similarity }), decision: similarity !== undefined && faceVerdict(similarity, data.threshold) };
}
export async function endVianteGallerySession(config: VianteConfig, tokens: string[]) {
  const manifests = await galleryManifests(config, tokens, true);
  await cleanupGalleryRecords(config, manifests.flatMap(manifest => manifest.records));
}
async function encryptRecognitionSession(config: VianteConfig, session: Session, purpose?: string) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encrypted = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await cookieKey(config.sessionSecret), new TextEncoder().encode(JSON.stringify({ ...session, ...(purpose ? { purpose } : {}) }))));
  const bytes = new Uint8Array(iv.length + encrypted.length); bytes.set(iv); bytes.set(encrypted, iv.length);
  return btoa(String.fromCharCode(...bytes));
}
async function saveSession(config: VianteConfig, session: Session) {
  setCookie(SESSION_COOKIE, await encryptRecognitionSession(config, session), { httpOnly: true, secure: new URL(getRequest().url).protocol === "https:", sameSite: "strict", path: "/", maxAge: 86400 });
}
async function readSession(config: VianteConfig, sessionToken?: string): Promise<Session | null> {
  const value = sessionToken ?? getCookie(SESSION_COOKIE);
  if (!value) return null;
  try {
    if (value.length > 4096) throw new Error("Invalid session proof.");
    const bytes = Uint8Array.from(atob(value), c => c.charCodeAt(0));
    const decoded = await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes.slice(0,12) }, await cookieKey(config.sessionSecret), bytes.slice(12));
    const payload = JSON.parse(new TextDecoder().decode(decoded));
    return sessionToken ? sessionSchema.extend({ purpose: z.literal("recognition-frame") }).parse(payload) : sessionSchema.parse(payload);
  } catch { throw new VianteError("SESSION_INVALID", "The recognition session is invalid. Please close it and retry."); }
}
export async function endVianteSession(config: VianteConfig, expectedSessionId?: string, sessionToken?: string, referenceId?: string) {
  const session = await readSession(config, sessionToken);
  if (!session) return;
  if (expectedSessionId && session.identity !== expectedSessionId) return;
  if (referenceId && session.faceId !== referenceId) throw new VianteError("SESSION_INVALID", "The enrolled reference does not belong to this recognition session.");
  await deleteOwnedFace(config, session.identity, session.faceId, "webcam");
  if (!sessionToken) deleteCookie(SESSION_COOKIE, { path: "/" });
  else {
    // An old tab's valid proof may clean only its record, never a newer cookie.
    let cookieSession: Session | null = null;
    try { cookieSession = await readSession(config); } catch { /* Cookie transport is optional for token-owned cleanup. */ }
    if (cookieSession?.identity === session.identity && cookieSession.faceId === session.faceId) deleteCookie(SESSION_COOKIE, { path: "/" });
  }
}
export async function startVianteSession(config: VianteConfig, image: string) {
  await cookieKey(config.sessionSecret);
  await endVianteSession(config);
  const photo = decodePhoto(image); await singleFace(config, photo);
  const identity = `astwebcam_${Date.now()}_${crypto.randomUUID()}`;
  const faceId = await enroll(config, VIANTE_GALLERY, identity, photo);
  const session = { identity, faceId, expires: Date.now() + 15 * 60 * 1000 };
  let sessionToken: string;
  try {
    await saveSession(config, session);
    sessionToken = await encryptRecognitionSession(config, session, "recognition-frame");
  }
  catch (error) { await deleteOwnedFace(config, identity, faceId, "webcam"); throw error; }
  return { started: true, sessionId: identity, referenceId: faceId, sessionToken };
}
export async function recognizeVianteFrame(config: VianteConfig, image: string, threshold = RECOGNITION_THRESHOLD * 100, expectedSessionId?: string, sessionToken?: string, referenceId?: string): Promise<FaceResult> {
  const session = await readSession(config, sessionToken);
  if (!session) throw new VianteError("SESSION_REQUIRED", "Start a recognition session first.");
  if (expectedSessionId && session.identity !== expectedSessionId) throw new VianteError("SESSION_INVALID", "The recognition session changed. Stop recognition and start again.");
  if (referenceId && session.faceId !== referenceId) throw new VianteError("SESSION_INVALID", "The enrolled reference does not belong to this recognition session.");
  if (session.expires < Date.now()) { await endVianteSession(config, expectedSessionId, sessionToken, referenceId); throw new VianteError("SESSION_EXPIRED", "This session expired. Start a new one."); }
  const matches = await photoMatches(config, decodePhoto(image), VIANTE_GALLERY, "5", true);
  const selectedMatches = expectedSessionId || sessionToken ? matches.filter(match => match.identity === session.identity && match.id === session.faceId) : matches;
  const similarity = visibleMatches(selectedMatches, session.identity)[0]?.similarity;
  return { hits: hits(selectedMatches, session.identity), ...(similarity === undefined ? {} : { similarity: similarity * 100 }), decision: similarity !== undefined && faceVerdict(similarity * 100, threshold) };
}
export async function checkVianteLiveness(config: VianteConfig, image: string) {
  return z.object({ result: z.enum(["likely_live", "suspected_spoof"]), live_score: z.number().finite() }).parse(await request(config, "/check", { image: decodePhoto(image), live: true, multipart: true }));
}
export function safeVianteError(error: unknown) {
  if (error instanceof VianteError) return { code: error.code, message: error.message };
  if (error instanceof z.ZodError) return { code: "UNSUPPORTED_RESPONSE", message: `Response validation failed: ${error.issues.slice(0,3).map(issue => `${issue.path.join(".") || "root"} ${issue.message}`).join("; ")}` };
  return { code: "UNSUPPORTED_RESPONSE", message: error instanceof Error && error.message ? error.message : "The service response could not be validated." };
}