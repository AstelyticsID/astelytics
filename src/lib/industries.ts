import type { MessageKey } from "@/lib/i18n/locales/en";

/** Solution tab keys in the homepage #solutions section. */
export type SolutionKey = "uvp" | "city" | "bank" | "retail" | "traffic";
export type IndustryTarget = { tab: SolutionKey } | { route: "/face-live-demo" | "/mobile-sdk-demo" };
export type IndustryKey = "cities" | "banking" | "telecom" | "retail" | "airports" | "border" | "energy" | "manufacturing" | "hospitality" | "infrastructure";

/** Industries with folded-in use cases (former Use Cases section) and their click target. */
export const INDUSTRIES: ReadonlyArray<{ key: IndustryKey; name: MessageKey; useCases: readonly MessageKey[]; target: IndustryTarget }> = [
  { key: "cities", name: "industry.cities", useCases: ["industry.cities.uc1", "industry.cities.uc2", "industry.cities.uc3"], target: { tab: "city" } },
  { key: "banking", name: "industry.banking", useCases: ["industry.banking.uc1", "industry.banking.uc2", "industry.banking.uc3"], target: { route: "/face-live-demo" } },
  { key: "telecom", name: "industry.telecom", useCases: ["industry.telecom.uc1", "industry.telecom.uc2", "industry.telecom.uc3"], target: { route: "/mobile-sdk-demo" } },
  { key: "retail", name: "industry.retail", useCases: ["industry.retail.uc1", "industry.retail.uc2", "industry.retail.uc3"], target: { tab: "retail" } },
  { key: "airports", name: "industry.airports", useCases: ["industry.airports.uc1", "industry.airports.uc2", "industry.airports.uc3"], target: { tab: "uvp" } },
  { key: "border", name: "industry.border", useCases: ["industry.border.uc1", "industry.border.uc2", "industry.border.uc3"], target: { route: "/face-live-demo" } },
  { key: "energy", name: "industry.energy", useCases: ["industry.energy.uc1", "industry.energy.uc2", "industry.energy.uc3"], target: { tab: "uvp" } },
  { key: "manufacturing", name: "industry.manufacturing", useCases: ["industry.manufacturing.uc1", "industry.manufacturing.uc2", "industry.manufacturing.uc3"], target: { tab: "uvp" } },
  { key: "hospitality", name: "industry.hospitality", useCases: ["industry.hospitality.uc1", "industry.hospitality.uc2", "industry.hospitality.uc3"], target: { tab: "retail" } },
  { key: "infrastructure", name: "industry.infrastructure", useCases: ["industry.infrastructure.uc1", "industry.infrastructure.uc2", "industry.infrastructure.uc3"], target: { tab: "traffic" } },
];
