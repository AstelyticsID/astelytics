import { describe, expect, it } from "vitest";
import { INDUSTRIES } from "@/lib/industries";
import { en } from "@/lib/i18n/locales/en";
import { demoReference } from "@/lib/demo-reference";

describe("Industries merge", () => {
  it("routes banking eKYC to the live face demo and telecom to mobile SDK", () => {
    expect(INDUSTRIES.find(i => i.key === "banking")?.target).toEqual({ route: "/face-live-demo" });
    expect(INDUSTRIES.find(i => i.key === "telecom")?.target).toEqual({ route: "/mobile-sdk-demo" });
  });
  it("folds every former use case into a card", () => {
    const all = INDUSTRIES.flatMap(i => i.useCases.map(k => en[k])).join(" ");
    for (const term of ["eKYC", "queue", "Perimeter", "PPE", "LPR", "watchlist"]) expect(all).toContain(term);
  });
});
describe("Demo reference", () => {
  it("formats AST-date-code", () => {
    expect(demoReference(new Date("2026-11-22T10:00:00Z"), () => 0)).toBe("AST-20261122-AAAAAA");
  });
});
