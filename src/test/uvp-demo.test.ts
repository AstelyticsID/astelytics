import { describe, expect, it } from "vitest";
import { UVP_CAMERAS, UVP_PROMPTS, searchUvp, uvpWorkflows } from "@/lib/uvp-demo";

describe("Unified command demonstration", () => {
  it("uses the four requested matrix feeds", () => {
    expect(UVP_CAMERAS.map(c => c.source)).toEqual(["city", "terminal", "retail", "incident"]);
  });
  it("finds the Gate 2 person in the terminal", () => {
    expect(searchUvp(UVP_PROMPTS[0])).toEqual([{ camera: "CAM-02", title: "Red jacket · Gate 2 candidate", confidence: "96.2%", at: 2 }]);
  });
  it("finds both safety events in CAM-04", () => {
    expect(searchUvp(UVP_PROMPTS[1]).map(r => [r.camera, r.at, r.confidence])).toEqual([["CAM-04", 0, "98.7%"], ["CAM-04", 14, "99.1%"]]);
  });
  it("finds the white SUV on the LPR camera", () => {
    expect(searchUvp(UVP_PROMPTS[2]).map(r => r.camera)).toEqual(["CAM-01"]);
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