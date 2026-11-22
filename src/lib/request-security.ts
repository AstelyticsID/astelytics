export const FACE_RESPONSE_LIMIT = 2_000_000;
// Dense crowd detections (100+ faces with optional fields) can exceed the default cap.
export const FACE_LARGE_RESPONSE_LIMIT = 25_000_000;

export function clientIp(header: (name: string) => string | undefined, fallback: string) {
  return header("cf-connecting-ip")?.trim() || header("x-forwarded-for")?.split(",")[0]?.trim() || header("x-real-ip")?.trim() || fallback;
}

export async function readLimitedResponse(response: Response, maxBytes = FACE_RESPONSE_LIMIT) {
  if (Number(response.headers.get("content-length")) > maxBytes) throw new Error(`Response too large (over ${maxBytes} bytes)`);
  const reader = response.body?.getReader();
  if (!reader) return "";
  let bytes = 0;
  let text = "";
  const decoder = new TextDecoder();
  try {
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      bytes += chunk.value.byteLength;
      if (bytes > maxBytes) { await reader.cancel(); throw new Error(`Response too large (over ${maxBytes} bytes)`); }
      text += decoder.decode(chunk.value, { stream: true });
    }
    return text + decoder.decode();
  } finally { reader.releaseLock(); }
}