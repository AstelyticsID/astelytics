import { describe, expect, it } from "vitest";
import { canCaptureLivenessFrame, captureLivenessSequence } from "@/lib/passive-liveness";

describe("passive liveness capture", () => {
  it("requires readyState >= 2 and videoWidth > 0", () => {
    expect(canCaptureLivenessFrame({ readyState: 1, videoWidth: 1920 })).toBe(false);
    expect(canCaptureLivenessFrame({ readyState: 2, videoWidth: 0 })).toBe(false);
    expect(canCaptureLivenessFrame({ readyState: 2, videoWidth: 1920 })).toBe(true);
  });
  it("captures exactly five frames sequentially", async () => {
    let count = 0;
    let pauses = 0;
    const frames = await captureLivenessSequence(async () => ++count, () => true, async () => { pauses++; });
    expect(frames).toEqual([1, 2, 3, 4, 5]);
    expect(pauses).toBe(4);
  });
  it("never completes cancelled captures", async () => {
    let active = true;
    const frames = await captureLivenessSequence(async () => { active = false; return 1; }, () => active, async () => {});
    expect(frames).toBeNull();
  });
  it("preserves backend errors instead of completing", async () => {
    await expect(captureLivenessSequence(async () => { throw new Error("HTTP 401: Unauthorized"); }, () => true, async () => {})).rejects.toThrow("HTTP 401: Unauthorized");
  });
});