import { describe, expect, it } from "vitest";
import { INITIAL_TWIN, applyTwinAction, twinTelemetry, TWIN_CAMERA_ZONES } from "@/lib/uvp-twin";
describe("Digital twin operator simulations", () => {
  it("starts with locked access and armed sensors", () => { expect(INITIAL_TWIN).toMatchObject({ unlocked: false, barrierOpen: false, armed: true }); });
  it("unlocks and relocks both access controls and logs each operator action", () => {
    const open = applyTwinAction(INITIAL_TWIN, "access", 3);
    expect(open).toMatchObject({ unlocked: true, barrierOpen: true, zone: 1 });
    const locked = applyTwinAction(open, "access", 4);
    expect(locked).toMatchObject({ unlocked: false, barrierOpen: false });
    expect(locked.logs.map(log => log.at)).toEqual([4, 3]);
  });
  it("uses 64% 380V 21.4°C and 100% UPS at startup", () => { expect(twinTelemetry(INITIAL_TWIN, 0)).toEqual({ load: 64, voltage: 380, cooling: "21.4", ups: 100 }); });
  it("simulates and clears a zone 04 SCADA warning", () => {
    const warning = applyTwinAction(INITIAL_TWIN, "warning", 5);
    expect(warning).toMatchObject({ warning: true, zone: 4 });
    expect(twinTelemetry(warning, 0).load).toBe(92);
    expect(applyTwinAction(warning, "warning", 6).warning).toBe(false);
  });
  it("fall pipeline unlocks emergency access and highlights zone 04", () => { expect(applyTwinAction(INITIAL_TWIN, "fall", 8)).toMatchObject({ unlocked: true, zone: 4 }); });
  it("LPR pipeline opens only barrier 1 and logs entry", () => { const state = applyTwinAction(INITIAL_TWIN, "lpr", 9); expect(state).toMatchObject({ barrierOpen: true, unlocked: false, zone: 1 }); expect(state.logs[0]?.at).toBe(9); });
  it("toggles the armed matrix", () => { expect(applyTwinAction(INITIAL_TWIN, "arm", 1).armed).toBe(false); });
  it("links the four requested 3D twin zones to their matrix cameras", () => { expect(TWIN_CAMERA_ZONES).toEqual([{ id: "CAM-01", label: "Gate A" }, { id: "CAM-02", label: "Terminal" }, { id: "CAM-03", label: "Retail" }, { id: "CAM-04", label: "Perimeter" }]); });
});