export const TWIN_CAMERA_ZONES = [
  { id: "CAM-01", label: "Gate A" },
  { id: "CAM-02", label: "Terminal" },
  { id: "CAM-03", label: "Retail" },
  { id: "CAM-04", label: "Perimeter" },
] as const;
export type TwinAction = "access" | "warning" | "arm" | "fall" | "lpr";
export type TwinState = { unlocked: boolean; barrierOpen: boolean; warning: boolean; armed: boolean; zone: number | null; sequence: number; logs: { id: number; at: number; message: string }[] };
export const INITIAL_TWIN: TwinState = { unlocked: false, barrierOpen: false, warning: false, armed: true, zone: null, sequence: 0, logs: [] };
export function applyTwinAction(state: TwinState, action: TwinAction, at: number): TwinState {
  let changes: Partial<TwinState> = {};
  let message = "";
  switch (action) {
    case "access": changes = { unlocked: !state.unlocked, barrierOpen: !state.unlocked, zone: 1 }; message = state.unlocked ? "Operator: Emergency Lock — gate and turnstiles secured" : "Operator: Emergency Unlock — gate and turnstiles unlocked"; break;
    case "warning": changes = { warning: !state.warning, zone: 4 }; message = state.warning ? "SCADA warning cleared — substation restored to 64% · 380V" : "SCADA threshold warning — substation load 92% · Zone 04 highlighted"; break;
    case "arm": changes = { armed: !state.armed, zone: 3 }; message = state.armed ? "Operator: Perimeter & fire matrix disarmed" : "Operator: Perimeter & fire matrix armed"; break;
    case "fall": changes = { unlocked: true, zone: 4 }; message = "Pipeline A: CAM-04 fall → Priority 1 → Emergency gate unlocked + Zone 04 highlighted"; break;
    case "lpr": changes = { barrierOpen: true, zone: 1 }; message = "Pipeline B: CAM-01 authorized LPR → Whitelist verified → Barrier #1 opened + Entry logged"; break;
  }
  const id = state.sequence + 1;
  return { ...state, ...changes, sequence: id, logs: [{ id, at, message }, ...state.logs].slice(0, 30) };
}
export function twinTelemetry(state: TwinState, time: number) {
  return { load: state.warning ? 92 : 64, voltage: 380, cooling: (21.4 + Math.sin(time / 9) * .1).toFixed(1), ups: 100 };
}