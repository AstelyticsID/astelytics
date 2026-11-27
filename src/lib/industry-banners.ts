import type { IndustryKey } from "@/lib/industries";
import cities from "@/assets/industries/cities.jpg.asset.json";
import banking from "@/assets/industries/banking.jpg.asset.json";
import telecom from "@/assets/industries/telecom.jpg.asset.json";
import retail from "@/assets/industries/retail.jpg.asset.json";
import airports from "@/assets/industries/airports.jpg.asset.json";
import border from "@/assets/industries/border.jpg.asset.json";
import energy from "@/assets/industries/energy.jpg.asset.json";
import manufacturing from "@/assets/industries/manufacturing.jpg.asset.json";
import hospitality from "@/assets/industries/hospitality.jpg.asset.json";
import infrastructure from "@/assets/industries/infrastructure.jpg.asset.json";

/** Presentation metadata per industry: card tag, banner render and HUD copy (product spec labels, not live telemetry). */
export const INDUSTRY_BANNERS: Record<IndustryKey, { image: string; tag: string; status: string; metrics: readonly [string, string] }> = {
  cities: { image: cities.url, tag: "VMS · GIS", status: "UVP-01 · CITY-WIDE GIS & RE-ID", metrics: ["LATENCY < 120ms", "STREAMS 10K+"] },
  banking: { image: banking.url, tag: "eKYC · SDK", status: "NIST TOP-RANKED · eKYC & LIVENESS", metrics: ["1:1 MATCH < 0.3s", "ISO 30107-3"] },
  telecom: { image: telecom.url, tag: "OCR · LIVENESS", status: "DIGITAL ID · SIM ONBOARDING", metrics: ["ONBOARDING < 60s", "OCR 200+ DOCS"] },
  retail: { image: retail.url, tag: "HEATMAPS", status: "FOOTFALL · QUEUE ANALYTICS", metrics: ["COUNT ACCURACY 98%", "ZONES REAL-TIME"] },
  airports: { image: airports.url, tag: "eGATE · AI", status: "BIOMETRIC eGATE · PASSENGER FLOW", metrics: ["GATE < 8s", "1:N SEARCH < 0.5s"] },
  border: { image: border.url, tag: "ANPR · 1:N", status: "MULTI-SCRIPT ANPR · BORDER GATE", metrics: ["PLATE READ 99%", "LANES MULTI"] },
  energy: { image: energy.url, tag: "THERMAL · 3D", status: "3D DIGITAL TWIN · THERMAL HSE", metrics: ["PERIMETER 24/7", "ALERT < 2s"] },
  manufacturing: { image: manufacturing.url, tag: "HSE · PPE", status: "PPE COMPLIANCE · SAFETY ZONES", metrics: ["PPE CLASSES 12", "ALERT < 1s"] },
  hospitality: { image: hospitality.url, tag: "ACCESS · LPR", status: "TOUCHLESS ACCESS · OCCUPANCY", metrics: ["ENTRY < 1s", "ISO 30107-3"] },
  infrastructure: { image: infrastructure.url, tag: "PERIMETER", status: "MULTI-LAYER PERIMETER · LiDAR", metrics: ["DETECTION < 1s", "UPTIME 99.9%"] },
};
