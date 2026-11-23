import type { MessageKey } from "@/lib/i18n/locales/en";

/** Solution tab keys in the homepage #solutions section. */
export type SolutionKey = "uvp" | "city" | "bank" | "retail" | "traffic";
export type IndustryKey = "cities" | "banking" | "telecom" | "retail" | "airports" | "border" | "energy" | "manufacturing" | "hospitality" | "infrastructure";

/** Informational industry cards, intentionally without navigation targets. */
export const INDUSTRIES: ReadonlyArray<{ key: IndustryKey; name: MessageKey; useCases: readonly MessageKey[] }> = [
  { key: "cities", name: "industry.cities", useCases: ["industry.cities.uc1", "industry.cities.uc2", "industry.cities.uc3", "industry.cities.uc4", "industry.cities.uc5", "industry.cities.uc6"] },
  { key: "banking", name: "industry.banking", useCases: ["industry.banking.uc1", "industry.banking.uc2", "industry.banking.uc3", "industry.banking.uc4", "industry.banking.uc5", "industry.banking.uc6"] },
  { key: "telecom", name: "industry.telecom", useCases: ["industry.telecom.uc1", "industry.telecom.uc2", "industry.telecom.uc3", "industry.telecom.uc4", "industry.telecom.uc5", "industry.telecom.uc6"] },
  { key: "retail", name: "industry.retail", useCases: ["industry.retail.uc1", "industry.retail.uc2", "industry.retail.uc3", "industry.retail.uc4", "industry.retail.uc5", "industry.retail.uc6"] },
  { key: "airports", name: "industry.airports", useCases: ["industry.airports.uc1", "industry.airports.uc2", "industry.airports.uc3", "industry.airports.uc4", "industry.airports.uc5", "industry.airports.uc6"] },
  { key: "border", name: "industry.border", useCases: ["industry.border.uc1", "industry.border.uc2", "industry.border.uc3", "industry.border.uc4", "industry.border.uc5", "industry.border.uc6"] },
  { key: "energy", name: "industry.energy", useCases: ["industry.energy.uc1", "industry.energy.uc2", "industry.energy.uc3", "industry.energy.uc4", "industry.energy.uc5", "industry.energy.uc6"] },
  { key: "manufacturing", name: "industry.manufacturing", useCases: ["industry.manufacturing.uc1", "industry.manufacturing.uc2", "industry.manufacturing.uc3", "industry.manufacturing.uc4", "industry.manufacturing.uc5", "industry.manufacturing.uc6"] },
  { key: "hospitality", name: "industry.hospitality", useCases: ["industry.hospitality.uc1", "industry.hospitality.uc2", "industry.hospitality.uc3", "industry.hospitality.uc4", "industry.hospitality.uc5", "industry.hospitality.uc6"] },
  { key: "infrastructure", name: "industry.infrastructure", useCases: ["industry.infrastructure.uc1", "industry.infrastructure.uc2", "industry.infrastructure.uc3", "industry.infrastructure.uc4", "industry.infrastructure.uc5", "industry.infrastructure.uc6"] },
];
