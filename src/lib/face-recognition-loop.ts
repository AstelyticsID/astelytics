import { faceVerdict, type FaceResult } from "@/lib/face-sandbox";

export const RECOGNITION_FRAME_INTERVAL = 2000;

export function recognitionStatus(result: FaceResult, threshold: number) {
  if (result.similarity === undefined) return "NO MATCH";
  return `${faceVerdict(result.similarity, threshold) ? "MATCH" : "NO MATCH"} (${result.similarity.toFixed(1)}%)`;
}

// One awaited request per tick, with a cancellable start-to-start interval.
export function startRecognitionLoop(options: {
  isActive: () => boolean;
  scan: () => Promise<void>;
  onError: (error: unknown) => void;
  intervalMs?: number;
}) {
  let stopped = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let wake: (() => void) | undefined;
  const active = () => !stopped && options.isActive();
  const done = (async () => {
    while (active()) {
      const started = performance.now();
      try { await options.scan(); }
      catch (error) { if (active()) options.onError(error); }
      if (!active()) break;
      await new Promise<void>(resolve => {
        wake = resolve;
        timer = setTimeout(resolve, Math.max(0, (options.intervalMs ?? RECOGNITION_FRAME_INTERVAL) - (performance.now() - started)));
      });
      timer = undefined;
      wake = undefined;
    }
  })();
  return { done, stop() { stopped = true; clearTimeout(timer); wake?.(); } };
}