import { z } from "zod";
import { faceRequestSchema, MAX_FACE_UPLOAD } from "@/lib/face-sandbox";

export const VIANTE_GALLERY = "admin:Demo list";
export const VERIFICATION_THRESHOLD = 0.9;
export const RECOGNITION_THRESHOLD = 0.9;
export const ATTRIBUTE_FIELDS = ["age", "gender", "glasses", "facial_hair", "mask", "headwear", "emotions"] as const;
export const imageSchema = faceRequestSchema.innerType().shape.images.element;
export const vianteRequestSchema = faceRequestSchema.innerType().extend({
  consent: z.literal(true),
  dimensions: z.array(z.object({ width: z.number().int().min(1).max(20000), height: z.number().int().min(1).max(20000) })).min(1).max(2),
}).superRefine((data, ctx) => {
  const count = data.module === "FACE VERIFICATION" ? 2 : data.module === "FACE SEARCH" ? data.images.length : 1;
  if ((data.module === "FACE SEARCH" && count > 2) || data.images.length !== count || data.dimensions.length !== count) ctx.addIssue({ code: "custom", message: `This scenario requires ${count} image(s).` });
});
export type VianteRequest = z.infer<typeof vianteRequestSchema>;
export type Box = [number, number, number, number];
export type Detection = { box: Box; score?: number };
export type Match = { id: string; identity: string; similarity: number };
export type Assessment = "likely_live" | "suspected_spoof" | "inconclusive";
export function livenessConsensus(results: Array<"likely_live" | "suspected_spoof">): Assessment {
  if (results.length !== 5) return "inconclusive";
  if (results.filter(value => value === "likely_live").length >= 4) return "likely_live";
  if (results.filter(value => value === "suspected_spoof").length >= 4) return "suspected_spoof";
  return "inconclusive";
}
export function temporaryIdentity(identity: string) {
  return /^(?:astsearch_|astwebcam_|webcam_|webverify_|astverify_|websearch_|search_|temp_)/.test(identity);
}
export function visibleMatches(matches: Match[], ownIdentity?: string) {
  return matches.filter(match => !temporaryIdentity(match.identity) || match.identity === ownIdentity);
}
export function whitelistedAttributes(input: Record<string, unknown>): Record<string, string> {
  return Object.fromEntries(ATTRIBUTE_FIELDS.flatMap(key => {
    const value = input[key];
    if (value === undefined || value === null) return [];
    if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") return [[key, String(value).slice(0, 200)]];
    if (key === "emotions" && typeof value === "object") return [[key, JSON.stringify(value).slice(0, 500)]];
    return [];
  }));
}
export function normalizedBox(box: Box, dimensions: { width: number; height: number }): Box {
  return [box[0] / dimensions.width, box[1] / dimensions.height, box[2] / dimensions.width, box[3] / dimensions.height];
}
export function decodePhoto(data: string) {
  const parsed = imageSchema.parse(data);
  const split = parsed.indexOf(",");
  const mime = parsed.slice(5, parsed.indexOf(";"));
  const bytes = Uint8Array.from(atob(parsed.slice(split + 1)), char => char.charCodeAt(0));
  if (!bytes.length || bytes.length > MAX_FACE_UPLOAD) throw new Error("Choose a photo up to 10 MB.");
  const jpeg = bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
  const png = [137,80,78,71,13,10,26,10].every((value, index) => bytes[index] === value);
  // The Viante contract accepts JPEG/PNG only, regardless of the browser's MIME label.
  if (!((mime === "image/jpeg" && jpeg) || (mime === "image/png" && png))) throw new Error("Viante requires a valid JPEG or PNG photo.");
  return new Blob([bytes], { type: mime });
}