import { createServerFn } from "@tanstack/react-start";
import { getRequest, getRequestHeader, setResponseHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { LIVE_RECOGNITION_REQUEST_LIMIT, recognitionSessionSchema } from "@/lib/face-recognition-session";
import { clientIp } from "@/lib/request-security";
import { vianteRequestSchema, imageSchema } from "@/lib/viante";
import { prepareGallerySchema, searchGallerySchema, enrollGallerySchema, cachedGallerySearchSchema, endGallerySchema } from "@/lib/face-gallery";
import { enrollVianteGallerySession, searchVianteGallerySession, endVianteGallerySession, prepareVianteGallery, searchVianteGallery, analyzeViante, startVianteSession, endVianteSession, recognizeVianteFrame, checkVianteLiveness, safeVianteError, VianteError } from "@/lib/viante.server";

const limits = new Map<string, { count: number; start: number }>();
function guard(lane: "analysis" | "frames" | "recognition" | "cleanup") {
  setResponseHeader("Cache-Control", "no-store");
  const origin = getRequestHeader("origin");
  if (origin && origin !== new URL(getRequest().url).origin) throw new VianteError("FORBIDDEN", "Cross-site face requests are not allowed.");
  if (lane === "cleanup") return;
  const ip = clientIp(getRequestHeader, "unknown"); const now = Date.now(); const key = `${lane}:${ip}`;
  const prior = limits.get(key); const current = prior && now - prior.start < 60000 ? prior : { count: 0, start: now };
  if (current.count >= (lane === "recognition" ? LIVE_RECOGNITION_REQUEST_LIMIT : lane === "frames" ? 60 : 12)) throw new VianteError("RATE_LIMITED", "Please wait a minute before running more checks.");
  current.count++; limits.set(key, current);
  if (limits.size > 1000) for (const [key,value] of limits) if (now - value.start > 60000) limits.delete(key);
}
const frameSchema = z.object({ image: imageSchema, consent: z.literal(true) });
export const enrollFaceGallerySession = createServerFn({ method: "POST" }).inputValidator((input: unknown) => enrollGallerySchema.parse(input)).handler(async ({ data }) => {
  try {
    guard("analysis");
    const config = { recognitionUrl: process.env["VIANTE_API_URL"], recognitionUsername: process.env["VIANTE_API_USERNAME"], recognitionPassword: process.env["VIANTE_API_PASSWORD"], sessionSecret: process.env["VIANTE_SESSION_SECRET"] };
    return { success: true as const, result: await enrollVianteGallerySession(config, data.gallery) };
  } catch (error) { return { success: false as const, ...safeVianteError(error) }; }
});
export const searchCachedFaceGallery = createServerFn({ method: "POST" }).inputValidator((input: unknown) => cachedGallerySearchSchema.parse(input)).handler(async ({ data }) => {
  try {
    guard("analysis");
    const config = { recognitionUrl: process.env["VIANTE_API_URL"], recognitionUsername: process.env["VIANTE_API_USERNAME"], recognitionPassword: process.env["VIANTE_API_PASSWORD"], sessionSecret: process.env["VIANTE_SESSION_SECRET"] };
    return { success: true as const, result: await searchVianteGallerySession(config, data) };
  } catch (error) { return { success: false as const, ...safeVianteError(error) }; }
});
export const endFaceGallerySession = createServerFn({ method: "POST" }).inputValidator((input: unknown) => endGallerySchema.parse(input)).handler(async ({ data }) => {
  try {
    guard("cleanup");
    const config = { recognitionUrl: process.env["VIANTE_API_URL"], recognitionUsername: process.env["VIANTE_API_USERNAME"], recognitionPassword: process.env["VIANTE_API_PASSWORD"], sessionSecret: process.env["VIANTE_SESSION_SECRET"] };
    await endVianteGallerySession(config, data.tokens);
    return { success: true as const, result: null };
  } catch (error) { return { success: false as const, ...safeVianteError(error) }; }
});
export const prepareFaceGallery = createServerFn({ method: "POST" }).inputValidator((input: unknown) => prepareGallerySchema.parse(input)).handler(async ({ data }) => {
  try {
    guard("analysis");
    const config = { recognitionUrl: process.env["VIANTE_API_URL"], recognitionUsername: process.env["VIANTE_API_USERNAME"], recognitionPassword: process.env["VIANTE_API_PASSWORD"] };
    return { success: true as const, result: await prepareVianteGallery(config, data.sources) };
  } catch (error) { return { success: false as const, ...safeVianteError(error) }; }
});
export const searchFaceGallery = createServerFn({ method: "POST" }).inputValidator((input: unknown) => searchGallerySchema.parse(input)).handler(async ({ data }) => {
  try {
    guard("analysis");
    const config = { recognitionUrl: process.env["VIANTE_API_URL"], recognitionUsername: process.env["VIANTE_API_USERNAME"], recognitionPassword: process.env["VIANTE_API_PASSWORD"] };
    return { success: true as const, result: await searchVianteGallery(config, data) };
  } catch (error) { return { success: false as const, ...safeVianteError(error) }; }
});
export const faceApiStatus = createServerFn({ method: "GET" }).handler(() => {
  setResponseHeader("Cache-Control", "no-store");
  return {
    configured: Boolean(process.env["VIANTE_API_URL"] && process.env["VIANTE_API_USERNAME"] && process.env["VIANTE_API_PASSWORD"]),
    livenessConfigured: Boolean(process.env["LIVENESS_API_URL"] && process.env["LIVENESS_API_USERNAME"] && process.env["LIVENESS_API_PASSWORD"]),
  };
});
export const forwardFaceRequest = createServerFn({ method: "POST" }).inputValidator((input: unknown) => vianteRequestSchema.parse(input)).handler(async ({ data }) => {
  try {
    guard("analysis");
    const config = {
      recognitionUrl: process.env["VIANTE_API_URL"], recognitionUsername: process.env["VIANTE_API_USERNAME"], recognitionPassword: process.env["VIANTE_API_PASSWORD"],
      livenessUrl: process.env["LIVENESS_API_URL"], livenessUsername: process.env["LIVENESS_API_USERNAME"], livenessPassword: process.env["LIVENESS_API_PASSWORD"], sessionSecret: process.env["VIANTE_SESSION_SECRET"],
    };
    const result = await analyzeViante(config, data);
    return { success: true as const, result };
  } catch (error) { return { success: false as const, ...safeVianteError(error) }; }
});
export const startFaceRecognition = createServerFn({ method: "POST" }).inputValidator((input: unknown) => frameSchema.parse(input)).handler(async ({ data }) => {
  try {
    guard("analysis");
    const config = {
      recognitionUrl: process.env["VIANTE_API_URL"], recognitionUsername: process.env["VIANTE_API_USERNAME"], recognitionPassword: process.env["VIANTE_API_PASSWORD"],
      livenessUrl: process.env["LIVENESS_API_URL"], livenessUsername: process.env["LIVENESS_API_USERNAME"], livenessPassword: process.env["LIVENESS_API_PASSWORD"], sessionSecret: process.env["VIANTE_SESSION_SECRET"],
    };
    const result = await startVianteSession(config, data.image);
    return { success: true as const, result };
  } catch (error) { return { success: false as const, ...safeVianteError(error) }; }
});
export const recognizeFaceFrame = createServerFn({ method: "POST" }).inputValidator((input: unknown) => frameSchema.merge(recognitionSessionSchema).extend({ threshold: z.number().min(0).max(100).default(90) }).parse(input)).handler(async ({ data }) => {
  try {
    guard("recognition");
    const config = {
      recognitionUrl: process.env["VIANTE_API_URL"], recognitionUsername: process.env["VIANTE_API_USERNAME"], recognitionPassword: process.env["VIANTE_API_PASSWORD"],
      livenessUrl: process.env["LIVENESS_API_URL"], livenessUsername: process.env["LIVENESS_API_USERNAME"], livenessPassword: process.env["LIVENESS_API_PASSWORD"], sessionSecret: process.env["VIANTE_SESSION_SECRET"],
    };
    const result = await recognizeVianteFrame(config, data.image, data.threshold, data.sessionId, data.sessionToken, data.referenceId);
    return { success: true as const, result };
  } catch (error) { return { success: false as const, ...safeVianteError(error) }; }
});
export const checkFaceLiveness = createServerFn({ method: "POST" }).inputValidator((input: unknown) => frameSchema.parse(input)).handler(async ({ data }) => {
  try {
    guard("frames");
    const config = {
      recognitionUrl: process.env["VIANTE_API_URL"], recognitionUsername: process.env["VIANTE_API_USERNAME"], recognitionPassword: process.env["VIANTE_API_PASSWORD"],
      livenessUrl: process.env["LIVENESS_API_URL"], livenessUsername: process.env["LIVENESS_API_USERNAME"], livenessPassword: process.env["LIVENESS_API_PASSWORD"], sessionSecret: process.env["VIANTE_SESSION_SECRET"],
    };
    const result = await checkVianteLiveness(config, data.image);
    return { success: true as const, result };
  } catch (error) { return { success: false as const, ...safeVianteError(error) }; }
});
export const endFaceRecognition = createServerFn({ method: "POST" }).inputValidator((input: unknown) => recognitionSessionSchema.parse(input)).handler(async ({ data }) => {
  try {
    guard("cleanup");
    const config = {
      recognitionUrl: process.env["VIANTE_API_URL"], recognitionUsername: process.env["VIANTE_API_USERNAME"], recognitionPassword: process.env["VIANTE_API_PASSWORD"],
      livenessUrl: process.env["LIVENESS_API_URL"], livenessUsername: process.env["LIVENESS_API_USERNAME"], livenessPassword: process.env["LIVENESS_API_PASSWORD"], sessionSecret: process.env["VIANTE_SESSION_SECRET"],
    };
    const result = await endVianteSession(config, data.sessionId, data.sessionToken, data.referenceId);
    return { success: true as const, result };
  } catch (error) { return { success: false as const, ...safeVianteError(error) }; }
});
