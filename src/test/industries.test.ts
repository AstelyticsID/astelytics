import { describe, expect, it } from "vitest";
import { INDUSTRIES } from "@/lib/industries";
import { en } from "@/lib/i18n/locales/en";
import { demoReference } from "@/lib/demo-reference";

describe("Industries merge", () => {
  it("keeps all ten industries informational without navigation targets", () => {
    expect(INDUSTRIES).toHaveLength(10);
    for (const industry of INDUSTRIES) expect(industry).not.toHaveProperty("target");
  });
  it("assigns six distinct solutions to each of the ten industries", () => {
    for (const industry of INDUSTRIES) {
      expect(industry.useCases).toHaveLength(6);
      expect(new Set(industry.useCases.map(key => en[key])).size).toBe(6);
    }
    expect(new Set(INDUSTRIES.flatMap(industry => industry.useCases)).size).toBe(60);
  });
});
describe("Demo reference", () => {
  it("formats AST-date-code", () => {
    expect(demoReference(new Date("2026-11-22T10:00:00Z"), () => 0)).toBe("AST-20261122-AAAAAA");
  });
});
