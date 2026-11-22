import { describe, expect, it } from "vitest";
import { CONTACT_EMAIL, GLOBAL_REGIONS, demoEmailHref } from "@/lib/contact";
import { HERO_SCENES, nextHeroScene } from "@/lib/hero-scenes";

describe("Global coverage and contact routing", () => {
  it("routes prepared demo emails to info@astelytics.com", () => {
    const url = demoEmailHref({ full_name: "Test Prospect", email: "prospect@example.com", company: "Global Enterprise", region: "Africa", message: "Please schedule a demo & SDK trial." });
    expect(CONTACT_EMAIL).toBe("info@astelytics.com");
    expect(url.startsWith("mailto:info@astelytics.com?")).toBe(true);
    expect(new URLSearchParams(url.split("?")[1]).get("body")).toContain("Region / Country: Africa");
  });
  it("supports the six requested global regions", () => {
    expect(GLOBAL_REGIONS).toEqual(["North America", "South America", "Europe", "MENA", "Asia", "Africa"]);
  });
  it("opens with UVP then shows Safe City, Banking, Retail and Traffic Control", () => {
    expect(HERO_SCENES.map(scene => scene.key)).toEqual(["uvp", "city", "bank", "retail", "traffic"]);
    expect(HERO_SCENES.map(scene => scene.camera)).toEqual(["UVP-01", "CAM-01", "CAM-02", "CAM-03", "CAM-05"]);
    expect(nextHeroScene(0)).toBe(1);
    expect(nextHeroScene(4)).toBe(0);
  });
  it("leaves the banking scene visible through the 7200ms verification gate", () => {
    expect(HERO_SCENES.find(scene => scene.key === "bank")?.duration).toBeGreaterThan(7200);
  });
});