import { z } from "zod";
export const MAX_FACE_UPLOAD = 10 * 1024 * 1024;
export const FACE_MODULES = ["FACE DETECTION", "FACE VERIFICATION", "FACE RECOGNITION", "FACE SEARCH", "LIVENESS DETECTION", "FACE ATTRIBUTES", "DASHBOARD", "MOBILE DEMO"] as const;
export type FaceModule = typeof FACE_MODULES[number];
export type InferenceModule = Exclude<FaceModule, "DASHBOARD" | "MOBILE DEMO">;
export type FaceImage = { src: string; name: string; sampleId?: string; width: number; height: number };
export const faceRequestSchema = z.object({
  module: z.enum(["FACE DETECTION", "FACE VERIFICATION", "FACE RECOGNITION", "FACE SEARCH", "LIVENESS DETECTION", "FACE ATTRIBUTES"]),
  images: z.array(z.string().max(Math.ceil(MAX_FACE_UPLOAD * 4 / 3) + 100).regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/)).min(1).max(2),
  threshold: z.number().min(0).max(100), landmarks: z.union([z.literal(5), z.literal(68)]),
}).superRefine((data, ctx) => { if (data.module === "FACE VERIFICATION" && data.images.length !== 2) ctx.addIssue({ code: "custom", message: "Verification requires reference and probe images" }); });
export type FaceRequest = z.infer<typeof faceRequestSchema>;
export const faceResultSchema = z.object({
  faceCount: z.number().int().min(0).optional(),
  box: z.tuple([z.number(), z.number(), z.number(), z.number()]).optional(),
  points: z.array(z.tuple([z.number(), z.number()])).max(200).optional(),
  boxes: z.array(z.tuple([z.number(), z.number(), z.number(), z.number()])).max(2000).optional(),
  referenceBox: z.tuple([z.number(), z.number(), z.number(), z.number()]).optional(),
  probeBox: z.tuple([z.number(), z.number(), z.number(), z.number()]).optional(),
  scores: z.array(z.number().min(0).max(1)).max(2000).optional(), quality: z.number().min(0).max(100).optional(), similarity: z.number().min(0).max(100).optional(),
  liveness: z.number().min(0).max(100).optional(), risk: z.string().max(100).optional(),
  assessment: z.enum(["likely_live", "suspected_spoof", "inconclusive"]).optional(),
  livenessFrames: z.array(z.object({ result: z.enum(["likely_live", "suspected_spoof"]), liveScore: z.number() })).max(5).optional(),
  attributes: z.record(z.string(), z.string().max(500)).optional(),
  faces: z.array(z.object({ box: z.tuple([z.number(), z.number(), z.number(), z.number()]), attributes: z.record(z.string(), z.string().max(500)) })).max(2000).optional(),
  decision: z.boolean().optional(),
  warning: z.string().optional(),
  hits: z.array(z.object({ id: z.string().max(80), galleryId: z.string().max(80).optional(), name: z.string().max(80), score: z.number().min(0).max(100), camera: z.string().max(80), timestamp: z.string().max(80), enrolled: z.string().max(80) })).max(1000).optional(),
});
export type FaceResult = z.infer<typeof faceResultSchema>;
export function validateFaceUpload(file: { size: number; type: string }) {
  if (file.size > MAX_FACE_UPLOAD) return "Image exceeds the 10 MB limit.";
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) return "Choose a JPEG, PNG or WebP image.";
  if (file.size === 0) return "This image is empty.";
  return null;
}
export function faceVerdict(score: number, threshold: number) { return score >= threshold; }
export function demoFaceResult(images: FaceImage[], points: 5 | 68, replay: boolean): FaceResult {
  const reference = images[0];
  const probe = images[1];
  const identical = reference?.src === probe?.src || (reference?.sampleId !== undefined && reference.sampleId === probe?.sampleId);
  const similarity = probe ? (identical ? 99.4 : 21.6) : 98.6;
  const arc = (cx: number, cy: number, rx: number, ry: number, count: number, start = 0, span = Math.PI * 2): [number,number][] => Array.from({length:count},(_,i) => { const a = start + span * i / Math.max(1,count-1); return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
  const coordinates: [number, number][] = points === 5 ? [[.4,.36],[.6,.36],[.5,.46],[.43,.56],[.57,.56]] : [
    ...arc(.5,.4,.2,.25,17,0,Math.PI),
    ...arc(.4,.33,.08,.03,5,Math.PI,Math.PI), ...arc(.6,.33,.08,.03,5,Math.PI,Math.PI),
    ...Array.from({length:4},(_,i):[number,number]=>[.5,.35+i*.035]), ...arc(.5,.48,.05,.02,5,0,Math.PI),
    ...arc(.4,.38,.055,.02,6), ...arc(.6,.38,.055,.02,6),
    ...arc(.5,.56,.08,.035,12), ...arc(.5,.56,.045,.015,8),
  ];
  return { faceCount: 1, box: [.27,.17,.46,.58], points: coordinates, quality: 97.2, similarity, liveness: replay ? 12.4 : 99.8, risk: replay ? "HIGH · SCREEN REPLAY SCENARIO" : "LOW · SAMPLE SCENARIO", attributes: { "Age range": "25–34", "Gender estimate": "Female", "Expression": "Neutral", "Yaw / Pitch / Roll": "2.1° / −1.4° / 0.8°", "Eyewear": "None", "Mask": "None" }, hits: [{ id: "1042", name: "Alex Morgan", score: similarity, camera: "CAM-02 · Terminal", timestamp: "2026-11-20 · 14:32:08", enrolled: "Sample gallery · 2026-10-14" }, { id: "1088", name: "Jordan Lee", score: 87.2, camera: "CAM-01 · Main Gate", timestamp: "2026-11-20 · 14:27:41", enrolled: "Sample gallery · 2026-10-18" }, { id: "1126", name: "Sam Taylor", score: 74.8, camera: "CAM-03 · Concourse", timestamp: "2026-11-20 · 13:58:12", enrolled: "Sample gallery · 2026-10-22" }] };
}
export function filterFaceHits(result: FaceResult, threshold: number) { return (result.hits ?? []).filter(hit => hit.score >= threshold).sort((a,b) => b.score - a.score); }