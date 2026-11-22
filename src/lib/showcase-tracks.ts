export type TrackFrame = { t: number; box: [number, number, number, number] };
export type ShowcaseTrack = { id: string; label: string; pedestrian?: boolean; metadata?: string; confidence?: string; anchor?: "left" | "right"; alarm?: boolean; crossing?: number; lift?: number; frames: TrackFrame[] };

// Keyframes are annotations of the bundled demo footage, not live AI detections.
export const terminalTracks: ShowcaseTrack[] = [
  { id: "p128", label: "ID #128 · Male", metadata: "Age: 28–34", confidence: "98.6%", crossing: 1.6, frames: [
    { t: 0, box: [.42,.29,.08,.48] }, { t: 1, box: [.385,.328,.112,.63] },
    { t: 2, box: [.316,.367,.143,.633] }, { t: 3, box: [.185,.5,.228,.5] }, { t: 4, box: [.011,.789,.176,.211] },
  ] },
  { id: "p129", label: "ID #129 · Female", metadata: "Age: 25–32", confidence: "98.9%", anchor: "right", alarm: true, frames: [
    { t: 0, box: [.486,.359,.092,.45] }, { t: 1, box: [.472,.402,.12,.58] },
    { t: 2, box: [.42,.492,.211,.508] }, { t: 3, box: [.464,.668,.191,.332] }, { t: 3.8, box: [.48,.93,.22,.07] },
  ] },
];
type Sample = [number, number, number, number, number];
const vehicle = (id: string, plate: string, metadata: string, samples: Sample[]): ShowcaseTrack => ({ id, label: plate, metadata, frames: samples.map(([t,x,y,w,h]) => ({ t, box: [x,y,w,h] })) });
const person = (id: string, label: string, samples: Sample[]): ShowcaseTrack => ({ id, label, pedestrian: true, frames: samples.map(([t,x,y,w,h]) => ({ t, box: [x,y,w,h] })) });
// Fictional metadata accompanies reviewed object trajectories; plates/names are not inferred from footage.
export const CITY_REVIEW_END = 2;
export const cityTracks: ShowcaseTrack[] = [
  vehicle("silver-turn", "GE-712-AA", "Mercedes E-Class · Silver · GEO", [[0,0,.462,.08,.072],[1,.14,.477,.109,.095],[2,.295,.49,.066,.131]]),
  vehicle("camry", "KSA-4821", "Toyota Camry · Grey · SAU", [[0,.529,.852,.054,.133],[1,.531,.855,.054,.134],[2,.529,.855,.054,.14]]),
  vehicle("taxi-middle", "DXB-9042", "Hyundai Sonata · Yellow · UAE", [[0,.582,.624,.056,.106],[1,.584,.586,.048,.094],[2,.572,.436,.047,.082]]),
  person("omar", "Omar Al-Mansoor · 99.1%", [[0,.221,.636,.023,.075],[1,.275,.63,.023,.078],[2,.329,.621,.022,.081]]),
  person("elena", "Elena Rostova · 98.7%", [[0,.712,.623,.023,.068],[1,.742,.635,.023,.073],[2,.771,.633,.023,.074]]),
];
export function boxAt(track: ShowcaseTrack, time: number): TrackFrame["box"] | undefined {
  const first = track.frames[0];
  const last = track.frames.at(-1);
  if (!first || !last || time < first.t || time > last.t) return;
  const end = track.frames.findIndex(frame => frame.t >= time);
  const right = track.frames[end];
  const left = track.frames[Math.max(0, end - 1)];
  if (!left || !right) return;
  const fraction = right.t === left.t ? 0 : (time - left.t) / (right.t - left.t);
  return left.box.map((value, i) => value + ((right.box[i] ?? value) - value) * fraction) as TrackFrame["box"];
}
export const RETAIL_BASE_VISITORS = 138;
export const LINE_FLASH_SECONDS = 0.6;
export function visitorCount(time: number) {
  return RETAIL_BASE_VISITORS + terminalTracks.filter(track => track.crossing !== undefined && time >= track.crossing).length;
}
export function countingLineFlash(time: number) {
  return terminalTracks.some(track => track.crossing !== undefined && time >= track.crossing && time < track.crossing + LINE_FLASH_SECONDS);
}
// Fictional audience aggregates for the retail demonstration; not derived from the footage.
export const audience = {
  female: { pct: 54, count: 75 },
  male: { pct: 46, count: 63 },
  ages: [{ range: "18–24", pct: 18 }, { range: "25–34", pct: 42 }, { range: "35–44", pct: 26 }, { range: "45+", pct: 14 }],
  dwell: "14m 20s",
};
export const queueZone = { name: "QUEUE ZONE A", people: 4, wait: "2m 15s", status: "Normal" };
export function peakAgeRange() {
  return audience.ages.reduce((peak, age) => (age.pct > peak.pct ? age : peak)).range;
}
