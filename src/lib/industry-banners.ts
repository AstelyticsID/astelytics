import type { MessageKey } from "@/lib/i18n/locales/en";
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
export const INDUSTRY_BANNERS: Record<IndustryKey, { image: string; tag: MessageKey; status: MessageKey; metrics: readonly [MessageKey, MessageKey] }> = {
  cities: { image: cities.url, tag: "industry.cities.banner.tag", status: "industry.cities.banner.status", metrics: ["industry.cities.banner.metric1", "industry.cities.banner.metric2"] },
  banking: { image: banking.url, tag: "industry.banking.banner.tag", status: "industry.banking.banner.status", metrics: ["industry.banking.banner.metric1", "industry.banking.banner.metric2"] },
  telecom: { image: telecom.url, tag: "industry.telecom.banner.tag", status: "industry.telecom.banner.status", metrics: ["industry.telecom.banner.metric1", "industry.telecom.banner.metric2"] },
  retail: { image: retail.url, tag: "industry.retail.banner.tag", status: "industry.retail.banner.status", metrics: ["industry.retail.banner.metric1", "industry.retail.banner.metric2"] },
  airports: { image: airports.url, tag: "industry.airports.banner.tag", status: "industry.airports.banner.status", metrics: ["industry.airports.banner.metric1", "industry.airports.banner.metric2"] },
  border: { image: border.url, tag: "industry.border.banner.tag", status: "industry.border.banner.status", metrics: ["industry.border.banner.metric1", "industry.border.banner.metric2"] },
  energy: { image: energy.url, tag: "industry.energy.banner.tag", status: "industry.energy.banner.status", metrics: ["industry.energy.banner.metric1", "industry.energy.banner.metric2"] },
  manufacturing: { image: manufacturing.url, tag: "industry.manufacturing.banner.tag", status: "industry.manufacturing.banner.status", metrics: ["industry.manufacturing.banner.metric1", "industry.manufacturing.banner.metric2"] },
  hospitality: { image: hospitality.url, tag: "industry.hospitality.banner.tag", status: "industry.hospitality.banner.status", metrics: ["industry.hospitality.banner.metric1", "industry.hospitality.banner.metric2"] },
  infrastructure: { image: infrastructure.url, tag: "industry.infrastructure.banner.tag", status: "industry.infrastructure.banner.status", metrics: ["industry.infrastructure.banner.metric1", "industry.infrastructure.banner.metric2"] },
};
