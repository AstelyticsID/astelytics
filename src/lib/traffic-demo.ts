export const TRAFFIC_PERIODS = ["Today", "This Week", "This Month"] as const;
export type TrafficPeriod = (typeof TRAFFIC_PERIODS)[number];
export const TRAFFIC_FILTERS = [
  "All Detections",
  "Speeding",
  "Illegal Parking",
  "Wrong Way",
  "LPR & Attributes",
] as const;
export type TrafficFilter = (typeof TRAFFIC_FILTERS)[number];

export function trafficScene(time: number) {
  return time < 8
    ? {
        key: "intersection",
        camera: "CAM-01 · Main Intersection",
        alert: "TRAFFIC VIOLATION ALERT · SPEEDING DETECTED (84 KM/H IN 50 ZONE)",
        telemetry: [
          "Speeding Detection: Active",
          "Driving Wrong Way: Monitored",
          "Illegal Parking / Crosswalk Obstruction: Clear",
        ],
      }
    : {
        key: "flow",
        camera: "CAM-05 · Central Avenue",
        alert: "CONGESTION MONITOR · TRAFFIC JAM DETECTED (DENSITY: 88%)",
        telemetry: [
          "LPR / ANPR: 2กข-3529 · 7กค-1804",
          "Make / Model / Color: White SUV · White Sedan · Black MPV · Yellow-Green Taxi",
          "Flow Speed: 11 km/h · Queue Length: High",
        ],
      };
}

export const VIOLATION_BREAKDOWN = [
  { label: "Speeding / High-Speed", value: 46 },
  { label: "Illegal Parking / Crosswalk Blockage", value: 34 },
  { label: "Driving Wrong Way & Lane Violation", value: 20 },
];
export const VEHICLE_CLASSES = [
  { label: "Sedans", value: 44 },
  { label: "SUVs & Crossovers", value: 28 },
  { label: "MPVs & Commercial Vans", value: 16 },
  { label: "Taxis & Motorbikes", value: 12 },
];
export const VEHICLE_COLORS = ["White 38%", "Black 24%", "Silver/Grey 21%", "Yellow/Green Taxi 9%", "Other 8%"];

export function trafficDashboard(period: TrafficPeriod, time = 0) {
  const totals = {
    Today: [48920, 312, 24],
    "This Week": [342180, 2145, 27],
    "This Month": [1485400, 9180, 29],
  } as const;
  const [baseVehicles, baseViolations, baseSpeed] = totals[period];
  const t = period === "Today" ? Math.max(0, time) : 0;
  const delta = Math.floor(t / 3) * 7;
  const vehicles = baseVehicles + delta,
    violations = baseViolations + Math.floor(t / 17);
  const speed = baseSpeed + Math.round(Math.sin(t / 5) * 3);
  const labels =
    period === "Today"
      ? ["00:00", "03:00", "06:00", "09:00", "12:00", "15:00", "18:00", "21:00"]
      : period === "This Week"
        ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
        : ["1–4", "5–8", "9–12", "13–16", "17–20", "21–24", "25–28", "29–30"];
  const weights =
    period === "Today"
      ? [3, 2, 8, 18, 13, 16, 24, 16]
      : period === "This Week"
        ? [13, 14, 13, 14, 16, 17, 13]
        : [10, 13, 11, 14, 12, 16, 15, 9];
  const density =
    period === "Today"
      ? [12, 8, 34, 72, 48, 64, 88, 55]
      : period === "This Week"
        ? [58, 64, 61, 68, 82, 76, 52]
        : [48, 62, 55, 70, 59, 84, 73, 46];

  return {
    vehicles,
    plates: period === "Today" ? 48626 + Math.round(delta * 0.994) : Math.round(vehicles * 0.994),
    violations,
    speed,
    congestion: Math.max(...density),
    points: labels.map((label, i) => {
      const isLast = i === labels.length - 1;
      const vDrift = period === "Today" && t > 0 && !isLast ? Math.round(Math.sin(t * 0.8 + i * 2) * 14) : 0;
      const cDrift = period === "Today" && t > 0 ? Math.round(Math.sin(t / 2.5 + i * 1.5) * 4) : 0;
      return {
        label,
        volume: Math.round((baseVehicles * (weights[i] ?? 0)) / 100) + (isLast ? delta : vDrift),
        congestion: (density[i] ?? 0) + cDrift,
      };
    }),
    breakdown: VIOLATION_BREAKDOWN.map((item, i) => {
      const shift =
        period === "Today" && t > 0
          ? i === 0
            ? Math.round(Math.sin(t / 3) * 2)
            : i === 1
              ? -Math.round(Math.sin(t / 3))
              : -Math.floor(Math.sin(t / 3))
          : 0;
      const pct = item.value + shift;
      const countBonus = period === "Today" && t > 0 ? Math.floor(t / 4) % (i + 3) : 0;
      return {
        ...item,
        value: pct,
        count: Math.round((violations * pct) / 100) + countBonus,
      };
    }),
    classes: VEHICLE_CLASSES.map((item) => ({ ...item, count: Math.round((vehicles * item.value) / 100) })),
  };
}

export const TRAFFIC_EVIDENCE = [
  {
    id: 1,
    plate: "2กข-3529",
    make: "Isuzu MU-X",
    color: "Pearl White",
    type: "SUV",
    speed: "12 km/h",
    event: "Traffic Jam / Queue Monitoring",
    camera: "CAM-05 · Central Avenue",
    filter: "LPR & Attributes",
    crop: "suv",
  },
  {
    id: 2,
    plate: "7กค-1804",
    make: "BMW 5-Series",
    color: "Alpine White",
    type: "Sedan",
    speed: "84 km/h (Limit 50)",
    event: "Speeding Violation (+34 km/h)",
    camera: "CAM-01 · Main Intersection",
    filter: "Speeding",
    crop: "sedan",
  },
  {
    id: 3,
    plate: "A-904-BK",
    make: "Toyota Alphard",
    color: "Jet Black",
    type: "MPV",
    speed: "0 km/h (04m 18s)",
    event: "Illegal Parking (No-Stopping Zone)",
    camera: "CAM-01 · Crosswalk East",
    filter: "Illegal Parking",
    crop: "mpv",
  },
  {
    id: 4,
    plate: "TX-4412",
    make: "Toyota Corolla",
    color: "Yellow-Green",
    type: "Taxi",
    speed: "46 km/h",
    event: "Driving Wrong Way Alert",
    camera: "CAM-02 · North Approach",
    filter: "Wrong Way",
    crop: "taxi",
  },
  {
    id: 5,
    plate: "M-518-CR",
    make: "Honda Civic",
    color: "White",
    type: "Sedan",
    speed: "48 km/h",
    event: "LPR & Make/Model Verified",
    camera: "CAM-05 · Central Avenue",
    filter: "LPR & Attributes",
    crop: "white",
  },
] as const;
export type TrafficEvidence = (typeof TRAFFIC_EVIDENCE)[number];
export function filterTrafficEvidence(search: string, filter: TrafficFilter) {
  const query = search.trim().toLowerCase();
  return TRAFFIC_EVIDENCE.filter(
    (row) =>
      (filter === "All Detections" || row.filter === filter) &&
      [row.plate, row.make, row.color, row.event, row.camera, row.type].join(" ").toLowerCase().includes(query),
  );
}
export function trafficCsv(rows: readonly TrafficEvidence[], period: TrafficPeriod) {
  const cells = (values: readonly (string | number)[]) =>
    values.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",");
  return (
    "\uFEFF" +
    [
      cells(["Period", "Plate", "Make", "Color", "Type", "Speed", "Event", "Camera", "Data Source"]),
      ...rows.map((row) =>
        cells([
          period,
          row.plate,
          row.make,
          row.color,
          row.type,
          row.speed,
          row.event,
          row.camera,
          "Illustrative demonstration — not measured detections",
        ]),
      ),
    ].join("\r\n")
  );
}
export function trafficLive(time: number) {
  const t = Math.max(0, time);
  return {
    flow: Math.round(42 + Math.sin(t / 3) * 8),
    speed: Math.round(24 + Math.sin(t / 5) * 3),
    density: Math.round(62 + Math.sin(t / 4) * 7),
    sampleIndex: Math.floor(t / 5) % TRAFFIC_EVIDENCE.length,
  };
}
