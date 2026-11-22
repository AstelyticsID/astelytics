import { describe, expect, it } from "vitest";
import { RETAIL_CAMERAS, rotatedRetailCamera } from "@/lib/retail-cameras";
describe("Retail camera selection", () => {
  it("limits retail captures to supermarket and mall footage", () => {
    expect(RETAIL_CAMERAS.map(camera => camera.key)).toEqual(["retail", "mall"]);
  });
  it("rotates every 10 seconds", () => {
    expect(rotatedRetailCamera("retail", 9999, false)).toBe("retail");
    expect(rotatedRetailCamera("retail", 10000, false)).toBe("mall");
    expect(rotatedRetailCamera("retail", 20000, false)).toBe("retail");
    expect(rotatedRetailCamera("mall", 10000, false)).toBe("retail");
  });
  it("keeps a manually selected camera even after multiple rotation intervals", () => {
    expect(rotatedRetailCamera("mall", 30000, true)).toBe("mall");
    expect(rotatedRetailCamera("retail", 10000, true)).toBe("retail");
  });
});