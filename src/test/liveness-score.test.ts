import { describe, expect, it } from "vitest";
import { livenessScorePercent } from "@/lib/passive-liveness";
describe("livenessScorePercent", () => {
  it("averages 0-1 provider scores as a percentage", () => expect(livenessScorePercent([0.9, 0.95, 1, 0.85, 0.8])).toBeCloseTo(90));
  it("returns 0 with no frames", () => expect(livenessScorePercent([])).toBe(0));
});
