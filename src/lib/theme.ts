import type { Language } from "@/lib/i18n/languages";

export type Theme = "dark" | "light";
export const DEFAULT_THEME: Theme = "dark";
export const THEME_STORAGE_KEY = "astelytics_theme";
export function storedTheme(value: string | null): Theme {
  return value === "light" ? "light" : DEFAULT_THEME;
}
export function nextTheme(theme: Theme): Theme {
  return theme === "dark" ? "light" : "dark";
}
export const THEME_LABELS: Record<Language, { light: string; dark: string }> = {
  en: { light: "Switch to Light Mode", dark: "Switch to Dark Mode" },
  ar: { light: "التبديل إلى الوضع الفاتح", dark: "التبديل إلى الوضع الداكن" },
  es: { light: "Cambiar a modo claro", dark: "Cambiar a modo oscuro" },
  fr: { light: "Passer au mode clair", dark: "Passer au mode sombre" },
  de: { light: "Zum hellen Modus wechseln", dark: "Zum dunklen Modus wechseln" },
  pt: { light: "Mudar para modo claro", dark: "Mudar para modo escuro" },
  ru: { light: "Включить светлую тему", dark: "Включить тёмную тему" },
  zh: { light: "切换到浅色模式", dark: "切换到深色模式" },
  ja: { light: "ライトモードに切り替え", dark: "ダークモードに切り替え" },
  ko: { light: "라이트 모드로 전환", dark: "다크 모드로 전환" },
  tr: { light: "Açık moda geç", dark: "Koyu moda geç" },
  hi: { light: "लाइट मोड पर जाएँ", dark: "डार्क मोड पर जाएँ" },
  it: { light: "Passa alla modalità chiara", dark: "Passa alla modalità scura" },
  id: { light: "Beralih ke mode terang", dark: "Beralih ke mode gelap" },
  ka: { light: "ნათელ რეჟიმზე გადართვა", dark: "მუქ რეჟიმზე გადართვა" },
  ms: { light: "Tukar ke mod cerah", dark: "Tukar ke mod gelap" },
  km: { light: "ប្តូរទៅរបៀបភ្លឺ", dark: "ប្តូរទៅរបៀបងងឹត" },
  kbd: { light: "Нэху режимым хуэкӀуэн", dark: "Жэщ режимым хуэкӀуэн" },
};