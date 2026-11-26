import { describe, expect, it } from "vitest";
import { CARD_HIGHLIGHTS, INDUSTRIES, stepIndustry } from "@/lib/industries";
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

describe("industry detail modal", () => {
  it("cards show 3 highlights and every industry has overview and deployment copy", () => {
    expect(CARD_HIGHLIGHTS).toBe(3);
    for (const i of INDUSTRIES) { expect(en[i.overview]).toBeTruthy(); expect(en[i.deployment]).toBeTruthy(); }
  });
  it("prev/next wraps around the 10 industries", () => {
    expect(stepIndustry(0, -1)).toBe(9);
    expect(stepIndustry(9, 1)).toBe(0);
    expect(stepIndustry(4, 1)).toBe(5);
  });
});
