export const SOC_CAMERAS = [
  { name: "Downtown Junction", source: "city" }, { name: "Airport Terminal Gate B", source: "terminal" },
  { name: "Retail Checkout Floor", source: "retail" }, { name: "Highway LPR North", source: "city" },
  { name: "Bank ATM Lobby", source: "terminal" }, { name: "Perimeter Gate West", source: "city" },
  { name: "Transit Concourse", source: "terminal" }, { name: "Retail Entrance", source: "retail" },
  { name: "Municipal Access Road", source: "city" },
] as const;
export type EventFilter = "All" | "Watchlist" | "LPR" | "Queue/Crowd";
const scenarios = [
  { category: "Watchlist", camera: "CAM-02", title: "Watchlist Match", confidence: "99.4%" },
  { category: "LPR", camera: "CAM-04", title: "LPR Plate Detected [DXB A-48291]", confidence: "98.7%" },
  { category: "Queue/Crowd", camera: "CAM-03", title: "Queue Threshold Alert (>3 pax)", confidence: "97.9%" },
  { category: "Perimeter", camera: "CAM-06", title: "Perimeter Intrusion", confidence: "99.1%" },
] as const;
export function socEvents(elapsed: number, filter: EventFilter) {
  const count = Math.floor(Math.max(0, elapsed) / 3) + 1;
  return Array.from({ length: Math.min(count, 40) }, (_, i) => {
    const sequence = count - i - 1;
    const scenario = scenarios[sequence % scenarios.length] ?? scenarios[0];
    return { ...scenario, id: sequence, at: sequence * 3 };
  }).filter(event => filter === "All" || event.category === filter);
}