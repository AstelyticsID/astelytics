export const RETAIL_SHOPPERS = 14;
export const QUEUE_THRESHOLD = 3;
export type Period = "Today" | "Last 7 Days" | "Peak Hours";
export function retailTelemetry(t: number) {
  const phase = ((t % 24) + 24) % 24;
  const queue = phase < 5 ? 2 : phase < 14 ? 5 : phase < 19 ? 3 : 1;
  return {
    visitors: 1428 + Math.floor(Math.max(0, t) / 9),
    inStore: 64 + (Math.floor(Math.max(0, t) / 9) % 3),
    dwell: "14m 20s",
    wait: queue > 3 ? "2m 15s" : "1m 45s",
    queue,
    alert: queue > QUEUE_THRESHOLD,
  };
}
export function shopperAt(id: number, time: number) {
  const lane = id % 3;
  const x = 240 + lane * 245 + (Math.floor(id / 3) % 2) * 42;
  const phase = (((time * 14 + id * 88) % 780) + 780) % 780;
  // Separated circulation lanes keep bodies clear of shelves and one another.
  let px = x,
    y = 96;
  if (phase < 260) y = 110 + phase;
  else if (phase < 340) y = 370;
  else if (phase < 540) y = 370 + (phase - 340) * 0.75;
  else if (phase < 670) {
    y = 520;
    px = x + (phase - 540) * 0.35;
  } else {
    y = 520 - (phase - 670) * 3.7;
    px = x + 46;
  }
  return {
    id: 104 + id * 4,
    x: px,
    y,
    dwell: 102 + id * 7 + Math.floor(time),
    gender: id % 2 ? "M" : "F",
    age: id % 2 ? "35–44" : "25–34",
    paused: phase >= 260 && phase < 340,
  };
}
export function timerLabel(seconds: number) {
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}
export function retailDashboard(period: Period, time = 0) {
  const live = retailTelemetry(time);
  const t = period === "Today" ? Math.max(0, time) : 0;
  const delta = period === "Today" ? live.visitors - 1428 : 0;
  const factor = period === "Last 7 Days" ? 6.4 : period === "Peak Hours" ? 0.42 : 1;
  const visitors = period === "Today" ? 1428 : Math.round(1428 * factor);
  const baseHours = [48, 72, 105, 160, 131, 98, 87, 112, 175, 204, 146, 90];

  const dShift = period === "Today" && t > 0 ? Math.round(Math.sin(t / 2.5) * 3) : 0;
  const ageShift = period === "Today" && t > 0 ? Math.round(Math.sin(t / 3) * 2) : 0;

  return {
    visitors: visitors + delta,
    current: period === "Peak Hours" ? 92 : period === "Today" ? live.inStore : 64,
    conversion: period === "Last 7 Days" ? "33.6%" : "34.8%",
    dwell:
      period === "Peak Hours"
        ? "17m 10s"
        : period === "Today"
          ? `14m ${20 + (Math.floor(Math.max(0, time) / 4) % 15)}s`
          : "14m 20s",
    wait: period === "Peak Hours" ? "2m 20s" : period === "Today" ? live.wait : "1m 45s",
    demographics: {
      gender: [
        { label: "Female", value: 58 + dShift },
        { label: "Male", value: 42 - dShift },
      ],
      age: [
        { label: "18–24", value: 19 - Math.round(ageShift / 2) },
        { label: "25–34 · Peak", value: 44 + ageShift },
        { label: "35–44", value: 23 - Math.floor(ageShift / 2) },
        { label: "45+", value: 14 },
      ],
    },
    hours: Array.from({ length: 12 }, (_, i) => {
      const drift = period === "Today" && t > 0 && i < 11 ? Math.round(Math.sin(t * 0.7 + i * 2) * 3) : 0;
      const v = Math.round((baseHours[i] ?? 0) * factor) + (i === 11 ? delta : drift);
      const conv = Math.round(v * 0.348);
      return {
        hour: `${i + 9}:00`,
        visitors: v,
        transactions: conv,
      };
    }),
  };
}

export const DEMOGRAPHICS = {
  gender: [
    { label: "Female", value: 58 },
    { label: "Male", value: 42 },
  ],
  age: [
    { label: "18–24", value: 19 },
    { label: "25–34 · Peak", value: 44 },
    { label: "35–44", value: 23 },
    { label: "45+", value: 14 },
  ],
};
export function retailZones(time: number, period: Period) {
  const t = period === "Today" ? Math.max(0, time) : 0;
  const live = retailTelemetry(t);
  return [
    { name: "Entrance Zone", people: 4 + (Math.floor(t / 3) % 3), status: "Normal", alert: false },
    { name: "Electronics Aisle", people: 12 + (Math.floor(t / 5) % 4), status: "Browsing", alert: false },
    { name: "Promo Island", people: 8 + (Math.floor(t / 4) % 3), status: "Engaged", alert: false },
    { name: "Checkout Register #1", people: 2 + (Math.floor(t / 6) % 2), status: "Open", alert: false },
    {
      name: "Checkout Register #2",
      people: live.queue,
      status: live.alert ? "Queue threshold" : "Normal",
      alert: live.alert,
    },
    { name: "Checkout Register #3", people: 1 + (Math.floor(t / 7) % 2), status: "Open", alert: false },
  ];
}
