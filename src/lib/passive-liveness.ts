import { canCaptureCameraFrame } from "@/lib/face-camera";

export const PASSIVE_LIVENESS_FRAMES = 5;

export function canCaptureLivenessFrame(video: { readyState: number; videoWidth: number }) {
  return canCaptureCameraFrame(video);
}

export function captureLivenessSequence<T>(capture: () => Promise<T>, isActive: () => boolean, pause: () => Promise<void>) {
  return (async () => {
    const frames: T[] = [];
    for (let index = 0; index < PASSIVE_LIVENESS_FRAMES; index++) {
      if (!isActive()) return null;
      frames.push(await capture());
      if (!isActive()) return null;
      if (index < PASSIVE_LIVENESS_FRAMES - 1) await pause();
    }
    return frames;
  })();
}
/** Average of the provider's per-frame `live_score`, shown as a percentage (0–1 scores are scaled). */
export function livenessScorePercent(scores: number[]) {
  if (!scores.length) return 0;
  const average = scores.reduce((sum, value) => sum + value, 0) / scores.length;
  return average <= 1 ? average * 100 : average;
}
