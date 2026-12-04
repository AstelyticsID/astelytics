import { describe, expect, it } from "vitest";
import { INITIAL_TWIN, applyTwinAction, twinTelemetry, twinHistory, pipelineStage, TWIN_CAMERA_ZONES } from "@/lib/uvp-twin";
describe("Digital twin operator simulations", () => {
  it("starts with locked access and armed sensors", () => { expect(INITIAL_TWIN).toMatchObject({ unlocked: false, barrierOpen: false, armed: true }); });
  it("unlocks and relocks both access controls and logs each operator action", () => {
    const open = applyTwinAction(INITIAL_TWIN, "access", 3);
    expect(open).toMatchObject({ unlocked: true, barrierOpen: true, zone: 1 });
    const locked = applyTwinAction(open, "access", 4);
    expect(locked).toMatchObject({ unlocked: false, barrierOpen: false });
    expect(locked.logs.map(log => log.at)).toEqual([4, 3]);
  });
  it("uses 64% 380V 21.4°C and 100% UPS at startup", () => { expect(twinTelemetry(INITIAL_TWIN, 0)).toMatchObject({ load: 64, voltage: 380, cooling: "21.4", ups: 100 }); });
  it("updates every digital metric over time", () => {
    const start = twinTelemetry(INITIAL_TWIN, 0), next = twinTelemetry(INITIAL_TWIN, 8);
    expect(next.load).not.toBe(start.load); expect(next.voltage).not.toBe(start.voltage);
    expect(next.cooling).not.toBe(start.cooling); expect(next.ups).not.toBe(start.ups);
    expect(twinHistory(INITIAL_TWIN, 8, "voltage").at(-1)).toBe(next.voltage);
  });
  it("tests sensors independently and resets only simulated alarms", () => {
    const north = applyTwinAction(INITIAL_TWIN,"sensor-north",1);
    const both = applyTwinAction(north,"sensor-fire",2);
    expect(both.alarms).toEqual(["north","fire"]);
    expect(applyTwinAction(both,"sensor-north",3).alarms).toEqual(["fire"]);
    expect(applyTwinAction(both,"reset-sensors",4).alarms).toEqual([]);
  });
  it("does not trigger tests on a disarmed sensor matrix", () => {
    const disarmed = applyTwinAction(INITIAL_TWIN,"arm",1);
    expect(applyTwinAction(disarmed,"sensor-fire",2)).toBe(disarmed);
  });
  it("runs three sequential stages on the shared elapsed clock", () => {
    expect(pipelineStage(5,5)).toBe(0); expect(pipelineStage(5,5.8)).toBe(1);
    expect(pipelineStage(5,6.6)).toBe(2); expect(pipelineStage(5,7.4)).toBe(3);
  });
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