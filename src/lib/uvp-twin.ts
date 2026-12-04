export const TWIN_CAMERA_ZONES = [
  { id: "CAM-01", label: "Gate A" },
  { id: "CAM-02", label: "Terminal" },
  { id: "CAM-03", label: "Retail" },
  { id: "CAM-04", label: "Perimeter" },
] as const;
export type TwinAction = "access" | "warning" | "arm" | "fall" | "lpr" | "sensor-north" | "sensor-bay" | "sensor-fire" | "reset-sensors";
export type TwinState = { unlocked: boolean; barrierOpen: boolean; warning: boolean; armed: boolean; zone: number | null; sequence: number; alarms: string[]; logs: { id: number; at: number; message: string }[] };
export const INITIAL_TWIN: TwinState = { unlocked: false, barrierOpen: false, warning: false, armed: true, zone: null, sequence: 0, alarms: [], logs: [] };
export function applyTwinAction(state: TwinState, action: TwinAction, at: number): TwinState {
  let changes: Partial<TwinState> = {};
  let message = "";
  switch (action) {
    case "access": changes = { unlocked: !state.unlocked, barrierOpen: !state.unlocked, zone: 1 }; message = state.unlocked ? "Operator: Emergency Lock — gate and turnstiles secured" : "Operator: Emergency Unlock — gate and turnstiles unlocked"; break;
    case "warning": changes = { warning: !state.warning, zone: 4 }; message = state.warning ? "SCADA warning cleared — substation restored to 64% · 380V" : "SCADA threshold warning — substation load 92% · Zone 04 highlighted"; break;
    case "arm": changes = { armed: !state.armed, zone: 3, alarms: [] }; message = state.armed ? "Operator: Perimeter & fire matrix disarmed" : "Operator: Perimeter & fire matrix armed"; break;
    case "sensor-north": case "sensor-bay": case "sensor-fire": {
      if (!state.armed) return state;
      const sensor = action.replace("sensor-", "");
      changes = { alarms: state.alarms.includes(sensor) ? state.alarms.filter(id => id !== sensor) : [...state.alarms, sensor], zone: sensor === "fire" ? 4 : 3 };
      message = `Simulated sensor test: ${sensor} — ${state.alarms.includes(sensor) ? "reset" : "alarm triggered"}`;
      break;
    }
    case "reset-sensors": changes = { alarms: [] }; message = "Operator: simulated sensor alarms acknowledged and reset"; break;
    case "fall": changes = { unlocked: true, zone: 4 }; message = "Pipeline A: CAM-04 fall → Priority 1 → Emergency gate unlocked + Zone 04 highlighted"; break;
    case "lpr": changes = { barrierOpen: true, zone: 1 }; message = "Pipeline B: CAM-01 authorized LPR → Whitelist verified → Barrier #1 opened + Entry logged"; break;
  }
  const id = state.sequence + 1;
  return { ...state, ...changes, sequence: id, logs: [{ id, at, message }, ...state.logs].slice(0, 30) };
}
export function twinTelemetry(state: TwinState, time: number) {
  const t = Math.max(0, time);
  const round = (n: number) => Math.round(n * 10) / 10;
  const ups = round(99.2 + .8 * Math.cos(t / 11));
  return {
    load: round((state.warning ? 92 : 64) + Math.sin(t / 2.5) * 2),
    voltage: round((state.warning ? 418 : 380) + Math.sin(t / 3) * 1.8),
    cooling: (21.4 + Math.sin(t / 4) * .6 + (state.warning ? 2.2 : 0)).toFixed(1),
    ups, frequency: round(50 + Math.sin(t / 3.5) * .1),
    reserve: Math.round(268 * ups / 100),
  };
}
export function twinHistory(state: TwinState, time: number, metric: "load" | "voltage" | "cooling" | "ups") {
  return Array.from({ length: 24 }, (_, i) => Number(twinTelemetry(state, Math.max(0, time - (23 - i)))[metric]));
}
export const TWIN_PIPELINES = [
  { id: "fall", label: "Pipeline A", nodes: ["CAM-04 · Fall / Man-Down", "UVP Rule Engine · Priority 1", "PSIM · Emergency access unlocked"] },
  { id: "lpr", label: "Pipeline B", nodes: ["CAM-01 · Authorized LPR", "Whitelist · Match verified", "SCADA / PSIM · Barrier #1 opened"] },
] as const;
export function pipelineStage(start: number, time: number) {
  return Math.min(3, Math.max(0, Math.floor((time - start + 1e-9) / .8)));
}
