export const FACE_ANALYTICS_RANGES = ["1H", "24H", "7D", "30D"] as const;
export type FaceAnalyticsRange = typeof FACE_ANALYTICS_RANGES[number];
export const FACE_ANALYTICS_CAMERAS = ["Main Entrance", "North Entrance", "Terminal Hall", "Lobby", "Reception", "Gate A", "Gate B", "Parking Entrance"] as const;
export type FaceAnalyticsCamera = "ALL CAMERAS" | typeof FACE_ANALYTICS_CAMERAS[number];
const volumes = [382, 314, 267, 216, 184, 142, 108, 76];
const multipliers: Record<FaceAnalyticsRange, number> = { "1H": 0.065, "24H": 1, "7D": 6.4, "30D": 26.7 };
const shape = [3, 2, 2, 3, 5, 8, 12, 15, 17, 14, 11, 10];

function split(total: number, weights: number[]) {
  const sum = weights.reduce((a, b) => a + b, 0);
  let remaining = total;
  return weights.map((weight, index) => {
    const value = index === weights.length - 1 ? remaining : Math.floor(total * weight / sum);
    remaining -= value;
    return value;
  });
}

export function faceAnalyticsDemo(range: FaceAnalyticsRange = "24H", camera: FaceAnalyticsCamera = "ALL CAMERAS") {
  const cameraIndex = FACE_ANALYTICS_CAMERAS.indexOf(camera === "ALL CAMERAS" ? "Main Entrance" : camera);
  const cameraRows = FACE_ANALYTICS_CAMERAS.map((name, index) => ({ name, count: Math.round((volumes[index] ?? 0) * multipliers[range]) })).filter(row => camera === "ALL CAMERAS" || row.name === camera);
  const events = cameraRows.reduce((sum, row) => sum + row.count, 0);
  const factor = events / 1689;
  const unique = Math.round(841 * factor);
  const matches = Math.round(132 * factor);
  const genderValues = split(events, camera === "ALL CAMERAS" ? [54, 43, 3] : [48 + cameraIndex, 47 - cameraIndex, 5]);
  const ageValues = split(events, [7, 28, 35, 21, 9]);
  const eventValues = split(events, shape);
  const uniqueValues = split(unique, shape);
  const trend = eventValues.map((all, index) => ({ label: range === "1H" ? `${String(index * 5).padStart(2, "0")}m` : range === "24H" ? `${String(index * 2).padStart(2, "0")}:00` : `D${Math.floor(index * (range === "7D" ? 7 : 30) / 12) + 1}`, all, unique: uniqueValues[index] ?? 0 }));
  const feed = Array.from({ length: 18 }, (_, index) => {
    const name = camera === "ALL CAMERAS" ? FACE_ANALYTICS_CAMERAS[(index + 1) % FACE_ANALYTICS_CAMERAS.length] ?? "Main Entrance" : camera;
    const match = index % 4 === 1;
    const seconds = 5873 - index * (range === "1H" ? 65 : range === "24H" ? 128 : 417);
    const clock = new Date(Math.max(0, seconds) * 1000).toISOString().slice(11, 19);
    return { id: `${range}-${name}-${index}`, time: range === "7D" || range === "30D" ? `D${index % (range === "7D" ? 7 : 30) + 1} ${clock}` : clock, camera: name, match, similarity: (98.43 - index * 0.13).toFixed(2) };
  });
  return {
    events, unique, matches, online: camera === "ALL CAMERAS" ? 36 : 1, totalCameras: camera === "ALL CAMERAS" ? 40 : 1,
    vip: Math.round(17 * factor), watchlist: Math.round(6 * factor), trend, cameras: cameraRows,
    gender: ["MALE", "FEMALE", "UNKNOWN"].map((name, index) => ({ name, count: genderValues[index] ?? 0 })),
    ages: ["0–17", "18–29", "30–44", "45–59", "60+"].map((name, index) => ({ name, count: ageValues[index] ?? 0 })), feed,
  };
}