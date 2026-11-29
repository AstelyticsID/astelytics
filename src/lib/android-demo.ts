import type { MessageKey } from "@/lib/i18n/locales/en";

/** Brand label kept identical across all locales. */
export const ANDROID_DEMO_LABEL = "Astelytics ID (Android Demo)";
/** Same destination the former "Face Mobile SDK Demo" link used. */
export const ANDROID_DEMO_PATH = "/mobile-sdk-demo";
export const ANDROID_DEMO_URL = `https://astelytics.com${ANDROID_DEMO_PATH}`;
export const EKYC_BADGES = ["NIST FRVT Top-Tier", "ISO/IEC 30107-3 PAD (L1/L2)", "1:N < 1s"] as const;

export const ANDROID_DEMO_FEATURES = [
  { title: "One-Shot / Passive Liveness", text: "android.f1" },
  { title: "Deepfake Defense", text: "android.f2" },
  { title: "1:1 & 1:N Face Matching", text: "android.f3" },
  { title: "Document Capture & OCR", text: "android.f4" },
] as const satisfies ReadonlyArray<{ title: string; text: MessageKey }>;
