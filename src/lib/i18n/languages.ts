export const LANGUAGES = [
  { code: "en", name: "English", dir: "ltr" },
  { code: "ar", name: "العربية", dir: "rtl" },
  { code: "es", name: "Español", dir: "ltr" },
  { code: "fr", name: "Français", dir: "ltr" },
  { code: "de", name: "Deutsch", dir: "ltr" },
  { code: "pt", name: "Português", dir: "ltr" },
  { code: "ru", name: "Русский", dir: "ltr" },
  { code: "zh", name: "中文", dir: "ltr" },
  { code: "ja", name: "日本語", dir: "ltr" },
  { code: "ko", name: "한국어", dir: "ltr" },
  { code: "tr", name: "Türkçe", dir: "ltr" },
  { code: "hi", name: "हिन्दी", dir: "ltr" },
  { code: "it", name: "Italiano", dir: "ltr" },
  { code: "id", name: "Bahasa Indonesia", dir: "ltr" },
  { code: "ka", name: "ქართული", dir: "ltr" },
  { code: "ms", name: "Bahasa Melayu", dir: "ltr" },
  { code: "km", name: "ខ្មែរ", dir: "ltr" },
  { code: "kbd", name: "Адыгэбзэ", dir: "ltr" },
] as const;

export type Language = (typeof LANGUAGES)[number]["code"];
export const DEFAULT_LANGUAGE: Language = "en";
export const LANGUAGE_STORAGE_KEY = "astelytics_lang";

export function isLanguage(value: string | null): value is Language {
  return LANGUAGES.some((language) => language.code === value);
}

export function languageDirection(language: Language): "ltr" | "rtl" {
  return LANGUAGES.find((item) => item.code === language)?.dir ?? "ltr";
}
