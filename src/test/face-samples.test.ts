import { describe, expect, it } from "vitest";
import { FACE_SAMPLES } from "@/lib/face-samples";

describe("Face sample portraits", () => {
  it("provides ten distinct one-click JPEG portraits without SVG placeholders", () => {
    expect(FACE_SAMPLES).toHaveLength(10);
    expect(new Set(FACE_SAMPLES.map(sample => sample.id)).size).toBe(10);
    for (const sample of FACE_SAMPLES) {
      expect(sample.url).toMatch(/^\/__l5e\/assets-v1\/.+\.jpg$/);
      expect(sample.url).not.toContain(".svg");
    }
  });
});
