import type { MessageKey } from "@/lib/i18n/locales/en";

/** Brand label kept identical across all locales. */
export const ANDROID_DEMO_LABEL = "Astelytics ID (Android Demo)";
export const EKYC_BADGES = ["NIST FRVT Top-Tier", "ISO/IEC 30107-3 PAD (L1/L2)", "1:N < 1s"] as const;

export const ANDROID_DEMO_FEATURES = [
  { title: "Active & Passive Liveness", titleKey: "android.f1Title", text: "android.f1" },
  { title: "Deepfake Defense", titleKey: "android.f2Title", text: "android.f2" },
  { title: "1:1 & 1:N Face Matching", titleKey: "android.f3Title", text: "android.f3" },
  { title: "Document Capture & OCR", titleKey: "android.f4Title", text: "android.f4" },
] as const satisfies ReadonlyArray<{ title: string; titleKey: MessageKey; text: MessageKey }>;
