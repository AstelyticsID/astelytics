import { describe, expect, it } from "vitest";
import { faceAnalyticsDemo, FACE_ANALYTICS_CAMERAS, FACE_ANALYTICS_RANGES } from "@/lib/face-analytics-demo";

describe("simulated face analytics", () => {
  it("defaults to the requested 24H example KPIs", () => {
    expect(faceAnalyticsDemo()).toMatchObject({ events: 1689, unique: 841, matches: 132, online: 36, totalCameras: 40, vip: 17, watchlist: 6 });
  });
  it("changes every period's volumes", () => {
    expect(new Set(FACE_ANALYTICS_RANGES.map(range => faceAnalyticsDemo(range).events)).size).toBe(4);
  });
  it("restricts camera rankings and event feeds to the selected camera", () => {
    for (const camera of FACE_ANALYTICS_CAMERAS) {
      const data = faceAnalyticsDemo("24H", camera);
      expect(data.cameras.map(row => row.name)).toEqual([camera]);
      expect(data.feed.every(row => row.camera === camera)).toBe(true);
      expect(data.events).toBeLessThan(1689);
      expect(data.online).toBe(1);
    }
  });
  it("keeps all chart totals consistent with the filtered KPIs", () => {
    for (const range of FACE_ANALYTICS_RANGES) for (const camera of ["ALL CAMERAS", ...FACE_ANALYTICS_CAMERAS] as const) {
      const data = faceAnalyticsDemo(range, camera);
      expect(data.trend.reduce((sum, row) => sum + row.all, 0)).toBe(data.events);
      expect(data.trend.reduce((sum, row) => sum + row.unique, 0)).toBe(data.unique);
      expect(data.gender.reduce((sum, row) => sum + row.count, 0)).toBe(data.events);
      expect(data.ages.reduce((sum, row) => sum + row.count, 0)).toBe(data.events);
    }
  });
});