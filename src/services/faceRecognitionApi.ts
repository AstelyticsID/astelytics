import { type FaceImage, type FaceResult } from "@/lib/face-sandbox";
import { vianteRequestSchema, type VianteRequest } from "@/lib/viante";

export type FaceRun = { result: FaceResult; request: VianteRequest; mode: "external"; latency: number };
export function createFaceRequest(module: VianteRequest["module"], images: FaceImage[], threshold: number, landmarks: 5 | 68, consent: boolean): VianteRequest {
  return vianteRequestSchema.parse({ module, images: images.map(image => image.src), dimensions: images.map(image => ({ width: image.width, height: image.height })), threshold, landmarks, consent });
}
export async function runFaceRecognition(options: { request: VianteRequest; configured: boolean; external: (request: VianteRequest) => Promise<FaceResult> }): Promise<FaceRun> {
  if (!options.configured) throw new Error("This face service is not configured. No biometric result was generated.");
  const start = performance.now();
  const result = await options.external(options.request);
  return { request: options.request, result, mode: "external", latency: Math.round(performance.now() - start) };
}