import { startRecognitionLoop } from "@/lib/face-recognition-loop";
import { z } from "zod";

export const LIVE_RECOGNITION_DURATION = 60000;
export const LIVE_RECOGNITION_INTERVAL = 500;
export const LIVE_RECOGNITION_REQUEST_LIMIT = 120;
export const recognitionSessionSchema = z.object({
  sessionId: z.string().min(1).max(120),
  referenceId: z.string().min(1).max(200),
  sessionToken: z.string().min(1).max(4096),
});
export type RecognitionSession = z.infer<typeof recognitionSessionSchema>;

export function recognitionSecondsRemaining(started: number, now: number) {
  return Math.max(0, Math.ceil((LIVE_RECOGNITION_DURATION - (now - started)) / 1000));
}

// A session owns one enrollment, one awaited frame at a time, and one cleanup.
export function createRecognitionSession(options: {
  enroll: () => Promise<RecognitionSession>;
  prepare: () => Promise<void>;
  scan: (session: RecognitionSession) => Promise<void>;
  end: (session: RecognitionSession) => Promise<void>;
  onSession: (session: RecognitionSession) => void;
  onReady: () => void;
  onStop: () => void;
  onError: (error: unknown) => void;
}) {
  let active = true;
  let session: RecognitionSession | undefined;
  let pending: Promise<unknown> | undefined;
  let loop: ReturnType<typeof startRecognitionLoop> | undefined;
  let expiry: ReturnType<typeof setTimeout> | undefined;
  let cleanup: Promise<void> | undefined;
  function stop() {
    if (cleanup) return cleanup;
    active = false;
    clearTimeout(expiry);
    loop?.stop();
    options.onStop();
    cleanup = (async () => {
      try { await pending; } catch { /* The original request reports its error. */ }
      await loop?.done;
      if (session) await options.end(session);
    })();
    return cleanup;
  }
  const done = (async () => {
    try {
      pending = options.enroll().then(value => { session = value; options.onSession(value); });
      await pending;
      if (!active) return;
      pending = options.prepare();
      await pending;
      if (!active || !session) return;
      options.onReady();
      expiry = setTimeout(() => { void stop().catch(options.onError); }, LIVE_RECOGNITION_DURATION);
      const enrolled = session;
      loop = startRecognitionLoop({
        intervalMs: LIVE_RECOGNITION_INTERVAL,
        isActive: () => active,
        scan: async () => { pending = options.scan(enrolled); await pending; },
        onError: options.onError,
      });
      await loop.done;
    } catch (error) { if (active) options.onError(error); }
    finally {
      try { await stop(); } catch (error) { options.onError(error); }
    }
  })();
  return { done, stop, isActive: () => active };
}