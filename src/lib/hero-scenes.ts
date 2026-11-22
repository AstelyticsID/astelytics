export const HERO_SCENES = [
  { key: "uvp", camera: "UVP-01", title: "Unified Visual Platform Command Center", duration: 10500 },
  { key: "city", camera: "CAM-01", title: "Safe City", duration: 8000 },
  { key: "bank", camera: "CAM-02", title: "Banking & eKYC", duration: 9500 },
  { key: "retail", camera: "CAM-03", title: "Retail", duration: 8000 },
  { key: "traffic", camera: "CAM-05", title: "Traffic Control", duration: 17000 },
] as const;
export function nextHeroScene(index: number) { return (index + 1) % HERO_SCENES.length; }