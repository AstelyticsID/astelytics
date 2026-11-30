import { INCIDENTS, vmsEvents } from "@/lib/vms-demo";

export const UVP_CAMERAS = [
  { id: "CAM-01", name: "Traffic LPR", source: "city", site: "Gate A" },
  { id: "CAM-02", name: "Terminal Biometrics", source: "terminal", site: "Terminal Hall" },
  { id: "CAM-03", name: "Retail & Heatmap", source: "retail", site: "Service Bay" },
  { id: "CAM-04", name: "HSE & Safety Incidents", source: "incident", site: "Perimeter North" },
] as const;
export type UvpBox = readonly [number, number, number, number];
export type UvpMatch = { id: string; camera: string; title: string; confidence: string; at: number; box?: UvpBox };
/** Indexed events grounded 1:1 in the reviewed annotations of the four recorded feeds (see vms-demo). */
export const UVP_INDEX: readonly (UvpMatch & { keywords: readonly string[] })[] = [
  { id: "fight", camera: "CAM-04", title: "Fight / physical altercation", confidence: "98.7%", at: 0, box: INCIDENTS[0].box, keywords: ["fight", "altercation", "violence", "safety"] },
  { id: "phone", camera: "CAM-04", title: "Mobile phone in restricted zone", confidence: "96.8%", at: 11, box: INCIDENTS[1].box, keywords: ["phone", "mobile", "hse", "violation"] },
  { id: "fall", camera: "CAM-04", title: "Falling person / man-down", confidence: "99.1%", at: 14, box: INCIDENTS[2].box, keywords: ["fall", "falling", "man-down", "safety"] },
  { id: "plate", camera: "CAM-01", title: "LPR plate DXB A-48291", confidence: "98.4%", at: 5, keywords: ["plate", "lpr", "vehicle", "car", "dxb", "48291"] },
  { id: "watchlist", camera: "CAM-02", title: "Watchlist face match · Terminal Hall", confidence: "99.2%", at: 2, keywords: ["watchlist", "face", "terminal", "match"] },
  { id: "crowd", camera: "CAM-03", title: "Crowd density threshold · Service Bay", confidence: "97.3%", at: 8, keywords: ["crowd", "queue", "density", "retail"] },
];
export const UVP_PRESETS = [
  { id: "safety", label: "uvp.preset.safety", events: ["fight", "fall", "phone"] },
  { id: "plate", label: "uvp.preset.plate", events: ["plate"] },
  { id: "watchlist", label: "uvp.preset.watchlist", events: ["watchlist"] },
  { id: "crowd", label: "uvp.preset.crowd", events: ["crowd"] },
] as const;
export const UVP_TIMELINE_SECONDS = 20;
export const UVP_SEARCH_DELAY_MS = 300;
function strip({ keywords: _k, ...match }: UvpMatch & { keywords: readonly string[] }): UvpMatch { return match; }
export function presetMatches(id: string): UvpMatch[] {
  const preset = UVP_PRESETS.find(p => p.id === id);
  return preset ? preset.events.map(e => strip(UVP_INDEX.find(i => i.id === e)!)) : [];
}
export function searchUvp(query: string): UvpMatch[] {
  const words = query.toLowerCase().split(/[^a-z0-9-]+/).filter(w => w.length > 2);
  if (!words.length) return [];
  return UVP_INDEX.filter(e => words.some(w => e.keywords.some(k => k === w || (w.length > 3 && k.startsWith(w))) || e.camera.toLowerCase() === w)).map(strip).slice(0, 3);
}
export const UVP_SITES = [
  { name: "Gate A", camera: "CAM-01", x: 18, y: 30, sensor: "Access control · Locked & synced" },
  { name: "Terminal Hall", camera: "CAM-02", x: 65, y: 25, sensor: "HVAC · Normal" },
  { name: "Service Bay", camera: "CAM-03", x: 40, y: 68, sensor: "Power · Normal (99.98%)" },
  { name: "Perimeter North", camera: "CAM-04", x: 80, y: 70, sensor: "Fire & perimeter · Armed" },
] as const;
export function searchUvp(query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  if (/fight|fall|safety/.test(q)) return [
    { camera: "CAM-04", title: "Fight / physical altercation", confidence: "98.7%", at: 0 },
    { camera: "CAM-04", title: "Falling person / man-down", confidence: "99.1%", at: 14 },
  ];
  if (/suv|lpr|white|plate/.test(q)) return [{ camera: "CAM-01", title: "White SUV · LPR candidate", confidence: "97.8%", at: 5 }];
  if (/red|jacket|person|gate 2/.test(q)) return [{ camera: "CAM-02", title: "Red jacket · Gate 2 candidate", confidence: "96.2%", at: 2 }];
  return [];
}
export function uvpWorkflows(elapsed: number) {
  return vmsEvents(elapsed, "All").flatMap(event => {
    if (event.title.includes("Falling Person")) return [{ id: event.id, at: event.at, title: "Rule #01: Fall Detected (CAM-04) → Unlock Emergency Gate + Dispatch Security", tone: "safety" }];
    if (event.category === "Watchlist") return [{ id: event.id, at: event.at, title: "Rule #02: Watchlist Match (CAM-02) → Alert Operator Console", tone: "watchlist" }];
    return [];
  }).slice(0, 6);
}