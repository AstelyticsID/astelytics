import { describe, expect, it } from "vitest";
import { NIST_IDENTIFICATION, NIST_VERIFICATION, NIST_KPIS } from "@/lib/nist-benchmarks";
describe("Owner-supplied FRTE data", () => {
  it("preserves the five identification rankings and FNIR percentages", () => {
    expect(NIST_IDENTIFICATION.map(r=>[r.rank,r.gallery,r.fnir])).toEqual([[1,"1.6M",3.34],[2,"1.6M",.08],[3,"1.6M",3.93],[4,"1.6M",.06],[4,"1.6M",.39]]);
  });
  it("preserves the three verification ranks and operating thresholds", () => {
    expect(NIST_VERIFICATION.map(r=>[r.rank,r.fnmr,r.fmr])).toEqual([[1,.27,.000001],[3,.29,.000001],[3,3.42,.00001]]);
  });
  it("keeps the four requested summary values", () => { expect(NIST_KPIS.map(k=>k.value)).toEqual(["#1","Top-3","99.92%","0.06%"]); });
});