import { describe, expect, it } from "vitest";
import { parseDetection } from "@/lib/viante.server";

describe("dense crowd detection parsing", () => {
  it("accepts 120 faces without num_detections and clamps edge boxes", () => {
    const detections = Array.from({ length: 120 }, (_, i) => ({ bbox: { x: i === 0 ? -4 : i, y: 2, w: 20, h: 20 }, score: 0.9 }));
    const parsed = parseDetection({ detections });
    expect(parsed).toHaveLength(120);
    expect(parsed[0]?.box).toEqual([0, 2, 16, 20]);
  });
  it("skips a malformed face instead of failing the whole image", () => {
    expect(parseDetection({ detections: [{ bbox: { x: 1, y: 1, w: 5, h: 5 } }, { landmarks: [] }] })).toHaveLength(1);
  });
});
