import { describe, expect, it } from "vitest";
import { ARCHITECTURE_FLOW, TECHNICAL_STANDARDS, TECHNOLOGY_PILLARS } from "@/lib/technology-content";

describe("technology content", () => {
  it("has six pillars with at most three tags", () => {
    expect(TECHNOLOGY_PILLARS).toHaveLength(6);
    for (const p of TECHNOLOGY_PILLARS) expect(p.tags.length).toBeLessThanOrEqual(3);
  });
  it("has a four-step architecture flow", () => expect(ARCHITECTURE_FLOW).toHaveLength(4));
  it("lists all 17 standards in four groups", () => {
    expect(TECHNICAL_STANDARDS).toHaveLength(4);
    expect(TECHNICAL_STANDARDS.flatMap((g) => g.items)).toHaveLength(17);
  });
});
