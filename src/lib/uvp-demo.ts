import { vmsEvents } from "@/lib/vms-demo";

export const UVP_CAMERAS = [
  { id: "CAM-01", name: "Traffic LPR", source: "city", site: "Gate A" },
  { id: "CAM-02", name: "Terminal Biometrics", source: "terminal", site: "Terminal Hall" },
  { id: "CAM-03", name: "Retail & Heatmap", source: "retail", site: "Service Bay" },
  { id: "CAM-04", name: "HSE & Safety Incidents", source: "incident", site: "Perimeter North" },
] as const;
export const UVP_PROMPTS = ["Find person in red jacket near Gate 2", "Show fight or fall safety alerts", "Locate white SUV via LPR"] as const;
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