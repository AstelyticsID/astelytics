import { boxAt, LINE_FLASH_SECONDS, type ShowcaseTrack } from "@/lib/showcase-tracks";

export { boxAt };

// One elapsed-time loop drives every overlay on the store still, so tags, counters
// and the entrance flash always agree with each other.
export const STORE_REVIEW_END = 6;

// Boxes are annotations of the bundled store still and hold position: the photo is a
// still, so only the review overlays move. Plates/names/demographics are fictional.
const shopper = (
  id: string,
  label: string,
  metadata: string,
  confidence: string,
  appearsAt: number,
  box: [number, number, number, number],
  anchor: "left" | "right" = "left",
  lift = 0,
): ShowcaseTrack => ({
  id,
  label,
  metadata,
  confidence,
  pedestrian: true,
  anchor,
  lift,
  frames: [{ t: appearsAt, box }, { t: STORE_REVIEW_END, box }],
});

export const storeTracks: ShowcaseTrack[] = [
  shopper("s204", "SHOPPER #204 · Female", "Age: 25–34 · Basket", "97.4%", 0.4, [0.1, 0.3, 0.07, 0.31]),
  shopper("s118", "SHOPPER #118 · Male", "Age: 35–44 · Cart", "98.1%", 1.1, [0.36, 0.18, 0.07, 0.35]),
  shopper("s301", "SHOPPER #301 · Female", "Age: 18–24 · Browsing", "96.8%", 1.8, [0.52, 0.23, 0.06, 0.29], "right"),
  // The three queue tags sit one behind another, so their labels are stacked clear of each other.
  shopper("q07", "QUEUE #07 · Female", "Age: 25–34 · Lane 1", "98.6%", 2.5, [0.73, 0.14, 0.06, 0.24], "right", 30),
  shopper("q08", "QUEUE #08 · Male", "Age: 45+ · Lane 1", "97.9%", 3.2, [0.77, 0.16, 0.05, 0.26], "right", 8),
  shopper("q09", "QUEUE #09 · Female", "Age: 35–44 · Lane 2", "98.3%", 3.9, [0.8, 0.21, 0.06, 0.26], "right"),
];

// Dwell-time heat on the reviewed floor area: entrance, checkout lane and main aisle.
export const storeHeat = [
  { kind: "heat-high", x: 78, y: 62, w: 26, h: 14, delay: 0 },
  { kind: "heat-high", x: 80, y: 30, w: 22, h: 26, delay: 0.4 },
  { kind: "heat-mid", x: 48, y: 66, w: 34, h: 14, delay: 1.2 },
  { kind: "heat-mid", x: 58, y: 40, w: 18, h: 22, delay: 0.8 },
  { kind: "heat-low", x: 12, y: 30, w: 20, h: 22, delay: 1.6 },
  { kind: "heat-low", x: 22, y: 86, w: 24, h: 14, delay: 2 },
  { kind: "heat-low", x: 84, y: 82, w: 22, h: 16, delay: 1.4 },
];

// Checkout queue footprint in 0–100 footage coordinates (top-left to bottom-right).
export const storeQueueZone = [
  [69, 14],
  [87, 10],
  [92, 49],
  [72, 53],
];

export const storeCountingLine = { x1: 62, y1: 72, x2: 90, y2: 60 };

export const storeQueue = { name: "CHECKOUT QUEUE", lanes: 3, people: 5, wait: "3m 05s", status: "Building" };

// People currently on the floor, and the moments a shopper crosses the counting line.
export const STORE_BASE_IN_STORE = 46;
export const storeEntries = [1.4, 3.0, 4.6];

export function inStoreCount(time: number) {
  return STORE_BASE_IN_STORE + storeEntries.filter(entry => time >= entry).length;
}

export function entranceFlash(time: number) {
  return storeEntries.some(entry => time >= entry && time < entry + LINE_FLASH_SECONDS);
}

// Fictional footfall aggregates for the store demonstration; not derived from the photo.
export const footfall = {
  hours: [
    { hour: "09", people: 42 },
    { hour: "10", people: 58 },
    { hour: "11", people: 71 },
    { hour: "12", people: 96 },
    { hour: "13", people: 88 },
    { hour: "14", people: 64 },
    { hour: "15", people: 57 },
    { hour: "16", people: 73 },
    { hour: "17", people: 112 },
    { hour: "18", people: 138 },
    { hour: "19", people: 121 },
    { hour: "20", people: 80 },
  ],
  dwell: "18m 40s",
  conversion: 31,
  zones: [
    { name: "Entrance", pct: 34, tone: "bg-primary" },
    { name: "Aisles", pct: 41, tone: "bg-verification" },
    { name: "Checkout", pct: 25, tone: "bg-audience-female" },
  ],
};

export const footfallTotal = footfall.hours.reduce((sum, hour) => sum + hour.people, 0);

export const peakHour = footfall.hours.reduce((peak, hour) => (hour.people > peak.people ? hour : peak));
