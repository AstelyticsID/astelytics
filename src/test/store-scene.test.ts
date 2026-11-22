import { describe, expect, it } from "vitest";
import {
  STORE_BASE_IN_STORE,
  STORE_REVIEW_END,
  boxAt,
  entranceFlash,
  footfall,
  footfallTotal,
  inStoreCount,
  peakHour,
  storeCountingLine,
  storeHeat,
  storeQueue,
  storeQueueZone,
  storeTracks,
} from "@/lib/store-scene";

describe("Store floor demonstration", () => {
  it("tags exactly six shoppers and queue customers", () => {
    expect(storeTracks.map(track => track.label)).toEqual([
      "SHOPPER #204 · Female",
      "SHOPPER #118 · Male",
      "SHOPPER #301 · Female",
      "QUEUE #07 · Female",
      "QUEUE #08 · Male",
      "QUEUE #09 · Female",
    ]);
  });

  it("reveals customer tags progressively across the reviewed span", () => {
    const first = storeTracks[0];
    const last = storeTracks.at(-1);
    if (!first || !last) throw new Error("Missing annotated shopper");
    expect(boxAt(first, 0.2)).toBeUndefined();
    expect(boxAt(first, 0.6)?.[0]).toBeCloseTo(0.1);
    expect(boxAt(last, 3.5)).toBeUndefined();
    expect(boxAt(last, 4.2)).toBeDefined();
  });

  it("drops every tag outside the reviewed span", () => {
    for (const track of storeTracks) {
      expect(boxAt(track, STORE_REVIEW_END + 1)).toBeUndefined();
    }
  });

  it("ticks IN STORE NOW on each entrance crossing and resets on loop", () => {
    expect(inStoreCount(0)).toBe(STORE_BASE_IN_STORE);
    expect(inStoreCount(2)).toBe(STORE_BASE_IN_STORE + 1);
    expect(inStoreCount(5.5)).toBe(STORE_BASE_IN_STORE + 3);
    expect(inStoreCount(0)).toBe(STORE_BASE_IN_STORE);
  });

  it("flashes the entrance counting line only briefly after each crossing", () => {
    expect(entranceFlash(1.3)).toBe(false);
    expect(entranceFlash(1.6)).toBe(true);
    expect(entranceFlash(2.4)).toBe(false);
    expect(entranceFlash(3.1)).toBe(true);
  });

  it("reports the checkout queue with 5 people, 3m 05s wait and Building status", () => {
    expect(storeQueue).toEqual({ name: "CHECKOUT QUEUE", lanes: 3, people: 5, wait: "3m 05s", status: "Building" });
  });

  it("keeps the queue footprint and counting line inside the footage", () => {
    for (const [x, y] of storeQueueZone) {
      expect(x).toBeGreaterThan(0);
      expect(x).toBeLessThan(100);
      expect(y).toBeGreaterThan(0);
      expect(y).toBeLessThan(100);
    }
    expect(storeCountingLine).toEqual({ x1: 62, y1: 72, x2: 90, y2: 60 });
  });

  it("keeps dwell heat on the reviewed floor area", () => {
    for (const blob of storeHeat) {
      expect(blob.x).toBeGreaterThan(2);
      expect(blob.x).toBeLessThan(98);
      expect(blob.y).toBeGreaterThan(2);
      expect(blob.y).toBeLessThan(98);
    }
  });

  it("stacks the three queue labels clear of each other", () => {
    const HEIGHT = 620; // rendered footage height in px at the retail tab width
    const LABEL_H = 32; // two 13px lines plus padding and border
    const anchors = storeTracks
      .filter(track => track.id.startsWith("q"))
      .map(track => ({ id: track.id, y: (track.frames[0]?.box[1] ?? 0) * HEIGHT - (track.lift ?? 0) }));
    expect(anchors.map(anchor => anchor.id)).toEqual(["q07", "q08", "q09"]);
    for (let index = 1; index < anchors.length; index += 1) {
      const gap = Math.abs((anchors[index]?.y ?? 0) - (anchors[index - 1]?.y ?? 0));
      expect(gap).toBeGreaterThanOrEqual(LABEL_H);
    }
  });

  it("sums hourly entries to 1,000 visitors with 18:00 as the peak", () => {
    expect(footfallTotal).toBe(1000);
    expect(peakHour).toEqual({ hour: "18", people: 138 });
    expect(footfall.dwell).toBe("18m 40s");
    expect(footfall.conversion).toBe(31);
  });

  it("splits time by zone across entrance, aisles and checkout", () => {
    expect(footfall.zones.map(zone => `${zone.name}:${zone.pct}`)).toEqual(["Entrance:34", "Aisles:41", "Checkout:25"]);
    expect(footfall.zones.reduce((sum, zone) => sum + zone.pct, 0)).toBe(100);
  });
});
