export const RETAIL_ROTATION_MS = 10_000;
export const RETAIL_CAMERAS = [
  { key: "retail", id: "CAM-03", label: "Checkout & Aisle", title: "CAM-03 · Supermarket" },
  { key: "mall", id: "CAM-04", label: "Atrium Heatmap & Flow", title: "CAM-04 · Mall Atrium · Flow & Demographics" },
] as const;
export type RetailCamera = (typeof RETAIL_CAMERAS)[number]["key"];
export function rotatedRetailCamera(camera: RetailCamera, elapsed: number, manuallySelected: boolean): RetailCamera {
  if (manuallySelected || elapsed < RETAIL_ROTATION_MS) return camera;
  return Math.floor(elapsed / RETAIL_ROTATION_MS) % 2 === 0 ? camera : camera === "retail" ? "mall" : "retail";
}