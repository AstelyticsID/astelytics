import { boxAt, type ShowcaseTrack } from "@/lib/showcase-tracks";
import { retailTelemetry } from "@/lib/retail-live";

export { boxAt };
// Length of the bundled royalty-free supermarket clip (Pexels #10901926); overlays loop with it.
export const RETAIL_VIDEO_END = 11.3;

type Sample = [number, number, number, number, number];
const shopper = (id: number, demo: string, dwellStart: number, samples: Sample[]): ShowcaseTrack & { dwellStart: number } => ({
  id: `r${id}`, label: `ID #${id}`, metadata: demo, pedestrian: true, dwellStart,
  frames: samples.map(([t, x, y, w, h]) => ({ t, box: [x, y, w, h] })),
});

// Hand-annotated keyframes of shoppers in the clip — demonstration overlays, not live detections.
export const retailVideoTracks = [
  shopper(104, "25–34 · F", 102, [[0,.44,.59,.12,.41],[2.5,.41,.59,.12,.41],[5,.40,.57,.13,.43],[7.5,.40,.57,.14,.43],[10,.30,.62,.13,.38]]),
  shopper(108, "35–44 · M", 131, [[0,.62,.62,.09,.38],[2.5,.60,.60,.10,.40],[5,.68,.56,.10,.40],[7.5,.72,.60,.08,.32],[10,.66,.60,.08,.32]]),
  shopper(112, "45+ · M", 76, [[2.5,.66,.62,.07,.32],[5,.60,.60,.08,.35],[7.5,.53,.57,.10,.43],[10,.51,.60,.11,.40]]),
  shopper(116, "25–34 · F", 58, [[5,.52,.60,.08,.40],[7.5,.64,.65,.12,.35]]),
];

// Queue detection zone (0–100 frame coordinates) and shelf glow spots.
export const retailVideoQueueZone = { x: 72, y: 62, w: 26, h: 33 };
export const retailVideoHeat = [
  { x: 30, y: 72, r: 14 }, { x: 52, y: 68, r: 12 }, { x: 82, y: 78, r: 15 }, { x: 14, y: 80, r: 10 },
];

export function dwellAt(start: number, time: number) {
  return start + Math.floor(time);
}

export function retailVideoHud(time: number, loops = 0) {
  return retailTelemetry(loops * RETAIL_VIDEO_END + time);
}
