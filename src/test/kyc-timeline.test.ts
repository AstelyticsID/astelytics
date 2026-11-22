import { describe, expect, it } from "vitest";
import { kycState, TURN_END, VERIFIED_AT } from "@/lib/kyc-timeline";

describe("Liveness demonstration completion gates", () => {
  it("keeps all verification checks pending while blinking", () => {
    expect(kycState(2000)).toEqual({ blink: true, turning: false, actionsComplete: false, verified: false });
  });
  it("does not complete actions before the head turn finishes", () => {
    expect(kycState(TURN_END - 1).actionsComplete).toBe(false);
    expect(kycState(TURN_END).actionsComplete).toBe(true);
  });
  it("passes verification only after both face animations finish", () => {
    expect(kycState(5000).verified).toBe(false);
    expect(kycState(VERIFIED_AT - 1).verified).toBe(false);
    expect(kycState(VERIFIED_AT).verified).toBe(true);
  });
});