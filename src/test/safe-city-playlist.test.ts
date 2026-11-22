import { describe, expect, it } from "vitest";
import { SAFE_CITY_SCENES, nextSafeCityScene } from "@/lib/safe-city-playlist";

describe("Safe City sequential playlist", () => {
  it("starts with Airport Terminal before City Junction", () => {
    expect(SAFE_CITY_SCENES.map(scene => scene.key)).toEqual(["terminal", "city"]);
  });
  it("advances from Airport to City on clip completion", () => {
    expect(nextSafeCityScene("terminal")).toBe("city");
  });
  it("loops back to Airport after City, including after manual selection", () => {
    expect(nextSafeCityScene("city")).toBe("terminal");
    expect(nextSafeCityScene(nextSafeCityScene("terminal"))).toBe("terminal");
  });
});