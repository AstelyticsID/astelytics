import { createContext, type Context, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { en, type MessageKey, type Messages } from "./locales/en";
import { ar } from "./locales/ar";
import { es } from "./locales/es";
import { fr } from "./locales/fr";
import { de } from "./locales/de";
import { pt } from "./locales/pt";
import { ru } from "./locales/ru";
import { zh } from "./locales/zh";
import { ja } from "./locales/ja";
import { ko } from "./locales/ko";
import { tr } from "./locales/tr";
import { hi } from "./locales/hi";
import { it } from "./locales/it";
import { id } from "./locales/id";
import { ka } from "./locales/ka";
import { ms } from "./locales/ms";
import { km } from "./locales/km";
import { kbd } from "./locales/kbd";
import { DEFAULT_LANGUAGE, isLanguage, languageDirection, LANGUAGE_STORAGE_KEY, type Language } from "./languages";

const catalogs: Record<Language, Partial<Messages>> = { en, ar, es, fr, de, pt, ru, zh, ja, ko, tr, hi, it, id, ka, ms, km, kbd };

type I18nContextValue = {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: MessageKey, variables?: Record<string, string | number>) => string;
};

// Keep one context instance across hot reloads so providers and consumers never diverge.
const contextStore = globalThis as typeof globalThis & { __astelyticsI18nContext?: Context<I18nContextValue | null> };
const I18nContext = contextStore.__astelyticsI18nContext ??= createContext<I18nContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(DEFAULT_LANGUAGE);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
      if (isLanguage(stored)) setLanguageState(stored);
    } catch {
      // Storage can be unavailable in privacy-restricted browsers; English remains available.
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = languageDirection(language);
  }, [language]);

  const setLanguage = useCallback((next: Language) => {
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, next);
    } catch {
      // The selected language still works for this session without persistence.
    }
    setLanguageState(next);
  }, []);

  const value = useMemo<I18nContextValue>(() => ({
    language,
    setLanguage,
    t: (key, variables) => {
      let message = catalogs[language][key] ?? en[key] ?? key;
      if (variables) for (const [name, replacement] of Object.entries(variables)) message = message.replaceAll(`{${name}}`, String(replacement));
      return message;
    },
  }), [language, setLanguage]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) throw new Error("useI18n must be used within LanguageProvider");
  return context;
}

export function translateEnglish(key: MessageKey, variables?: Record<string, string | number>) {
  let message: string = en[key];
  if (variables) for (const [name, replacement] of Object.entries(variables)) message = message.replaceAll(`{${name}}`, String(replacement));
  return message;
}
