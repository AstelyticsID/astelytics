export const SAFE_CITY_SCENES = [
  { key: "terminal", label: "01 · Airport Terminal (Watchlist)" },
  { key: "city", label: "02 · City Junction (LPR & Flow)" },
] as const;
export type SafeCityScene = typeof SAFE_CITY_SCENES[number]["key"];
export function nextSafeCityScene(scene: SafeCityScene): SafeCityScene {
  return scene === "terminal" ? "city" : "terminal";
}