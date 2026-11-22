// Supplied by the site owner; algorithm ID and dated NIST report are pending.
export const NIST_IDENTIFICATION = [
  { rank: 1, track: "Visa → Kiosk (Investigation)", gallery: "1.6M", fnir: 3.34 },
  { rank: 2, track: "Visa → Border (99.92% Rank-1 Rate)", gallery: "1.6M", fnir: 0.08 },
  { rank: 3, track: "Mugshot → Profile 90°", gallery: "1.6M", fnir: 3.93 },
  { rank: 4, track: "Mugshot → Mugshot", gallery: "1.6M", fnir: 0.06 },
  { rank: 4, track: "Border → Border (≥10 years aging)", gallery: "1.6M", fnir: 0.39 },
] as const;
export const NIST_VERIFICATION = [
  { rank: 1, track: "Non-frontal Visa (Yaw ≥45°) → Border", fnmr: 0.27, fmr: 0.000001 },
  { rank: 3, track: "Border → Border", fnmr: 0.29, fmr: 0.000001 },
  { rank: 3, track: "Border → Kiosk", fnmr: 3.42, fmr: 0.00001 },
] as const;
export const NIST_KPIS = [{ value: "#1", label: "Top Rank Positions" }, { value: "Top-3", label: "6 Global Track Placements" }, { value: "99.92%", label: "Rank-1 Visa → Border Accuracy" }, { value: "0.06%", label: "Lowest 1:N Error Rate (FNIR)" }] as const;