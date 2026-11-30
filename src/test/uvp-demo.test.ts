import { describe, expect, it } from "vitest";
import { UVP_CAMERAS, UVP_INDEX, presetMatches, searchUvp, uvpWorkflows } from "@/lib/uvp-demo";

describe("Unified command demonstration", () => {
  it("uses the four requested matrix feeds", () => {
    expect(UVP_CAMERAS.map(c => c.source)).toEqual(["city", "terminal", "retail", "incident"]);
  });
  it("maps the safety preset to the three annotated CAM-04 incidents", () => {
    expect(presetMatches("safety").map(r => [r.camera, r.at, r.confidence])).toEqual([["CAM-04", 0, "98.7%"], ["CAM-04", 14, "99.1%"], ["CAM-04", 11, "96.8%"]]);
    expect(presetMatches("safety").every(r => r.box)).toBe(true);
  });
  it("maps plate, watchlist and crowd presets to their indexed feeds and times", () => {
    expect(presetMatches("plate").map(r => [r.camera, r.at])).toEqual([["CAM-01", 5]]);
    expect(presetMatches("watchlist").map(r => [r.camera, r.at])).toEqual([["CAM-02", 2]]);
    expect(presetMatches("crowd").map(r => [r.camera, r.at])).toEqual([["CAM-03", 8]]);
  });
  it("keyword-matches typed queries against indexed events only", () => {
    expect(searchUvp("Show license plate DXB").map(r => r.id)).toEqual(["plate"]);
    expect(searchUvp("someone falling").map(r => r.id)).toEqual(["fall"]);
  });
  it("keeps confidence between 96.8% and 99.2%", () => {
    for (const e of UVP_INDEX) { const v = parseFloat(e.confidence); expect(v).toBeGreaterThanOrEqual(96.8); expect(v).toBeLessThanOrEqual(99.2); }
  });
  it("does not invent matches for unknown searches", () => {
    expect(searchUvp("blue helicopter")).toEqual([]);
    expect(searchUvp(" ")).toEqual([]);
  });
  it("gates fall automation at the annotated 14-second event", () => {
    expect(uvpWorkflows(13.9).some(r => r.tone === "safety")).toBe(false);
    expect(uvpWorkflows(14).find(r => r.tone === "safety")?.at).toBe(14);
  });
  it("gates the watchlist workflow at two seconds", () => {
    expect(uvpWorkflows(1.9)).toEqual([]);
    expect(uvpWorkflows(2).map(r => r.tone)).toEqual(["watchlist"]);
  });
});