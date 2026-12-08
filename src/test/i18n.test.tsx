import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { LanguageProvider, useI18n } from "@/lib/i18n";
import { LANGUAGES, LANGUAGE_STORAGE_KEY, isLanguage, languageDirection } from "@/lib/i18n/languages";
import { en, type MessageKey, type Messages } from "@/lib/i18n/locales/en";
import { ar } from "@/lib/i18n/locales/ar";
import { es } from "@/lib/i18n/locales/es";
import { fr } from "@/lib/i18n/locales/fr";
import { de } from "@/lib/i18n/locales/de";
import { pt } from "@/lib/i18n/locales/pt";
import { ru } from "@/lib/i18n/locales/ru";
import { zh } from "@/lib/i18n/locales/zh";
import { ja } from "@/lib/i18n/locales/ja";
import { ko } from "@/lib/i18n/locales/ko";
import { tr } from "@/lib/i18n/locales/tr";
import { hi } from "@/lib/i18n/locales/hi";
import { it as italian } from "@/lib/i18n/locales/it";
import { id } from "@/lib/i18n/locales/id";
import { ka } from "@/lib/i18n/locales/ka";
import { ms } from "@/lib/i18n/locales/ms";
import { km } from "@/lib/i18n/locales/km";
import { kbd } from "@/lib/i18n/locales/kbd";
import { ARCHITECTURE_FLOW, TECHNOLOGY_PILLARS } from "@/lib/technology-content";
import { INDUSTRY_BANNERS } from "@/lib/industry-banners";

const catalogs: Record<string, Partial<Messages>> = { en, ar, es, fr, de, pt, ru, zh, ja, ko, tr, hi, it: italian, id, ka, ms, km, kbd };
const keys = Object.keys(en) as MessageKey[];

function Probe() {
  const { language, setLanguage, t } = useI18n();
  return <div><span data-testid="language">{language}</span><span>{t("nav.solutions")}</span><button onClick={() => setLanguage("ar")}>Arabic</button></div>;
}

describe("Native internationalization", () => {
  beforeEach(() => { window.localStorage.clear(); document.documentElement.dir = "ltr"; document.documentElement.lang = "en"; });

  it("provides exactly the 18 requested languages with Arabic as the only RTL locale", () => {
    expect(LANGUAGES.map(language => language.code)).toEqual(["en", "ar", "es", "fr", "de", "pt", "ru", "zh", "ja", "ko", "tr", "hi", "it", "id", "ka", "ms", "km", "kbd"]);
    expect(LANGUAGES.filter(language => languageDirection(language.code) === "rtl").map(language => language.code)).toEqual(["ar"]);
    expect(isLanguage("ka")).toBe(true);
    expect(isLanguage("ms")).toBe(true);
    expect(languageDirection("ms")).toBe("ltr");
    expect(LANGUAGES.find(language => language.code === "km")?.name).toBe("ខ្មែរ");
    expect(languageDirection("km")).toBe("ltr");
    expect(LANGUAGES.find(language => language.code === "kbd")?.name).toBe("Адыгэбзэ");
    expect(languageDirection("kbd")).toBe("ltr");
    expect(isLanguage("xx")).toBe(false);
  });

  it("keeps every message placeholder in the Khmer catalog", () => {
    for (const key of keys) {
      const placeholders = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();
      expect(placeholders(km[key]), key).toEqual(placeholders(en[key]));
      expect(placeholders(kbd[key]), `kbd:${key}`).toEqual(placeholders(en[key]));
    }
  });

  it("contains a nonempty translation for every English key in every locale", () => {
    for (const language of LANGUAGES) {
      const catalog = catalogs[language.code];
      expect(catalog, language.code).toBeDefined();
      for (const key of keys) expect(catalog?.[key], `${language.code}:${key}`).toBeTruthy();
    }
  });

  it("defines every technology and industry banner key explicitly in all 16 catalogs without relying on fallback", () => {
    const presentationKeys = [
      ...TECHNOLOGY_PILLARS.flatMap(p => [p.title, p.text, ...p.tags]),
      ...ARCHITECTURE_FLOW.flatMap(step => [step.title, step.text]),
      ...Object.values(INDUSTRY_BANNERS).flatMap(banner => [banner.tag, banner.status, ...banner.metrics]),
    ];
    expect(new Set(presentationKeys).size).toBe(78);
    for (const language of LANGUAGES) {
      const catalog = catalogs[language.code];
      for (const key of presentationKeys) {
        expect(Object.hasOwn(catalog ?? {}, key), `${language.code}:${key}`).toBe(true);
      }
    }
  });

  it("preserves required technical glossary terms in every locale", () => {
    for (const language of LANGUAGES) {
      const catalog = catalogs[language.code] ?? {};
      expect(catalog["solution.uvp.item3"], language.code).toContain("Visual LLM");
      expect(catalog["solution.uvp.item4"], language.code).toContain("Digital Twin");
      expect(catalog["solution.uvp.item5"], language.code).toContain("PSIM");
      expect(catalog["solution.uvp.item5"], language.code).toContain("SCADA");
      expect(catalog["technology.ingestion.text"], language.code).toContain("RTSP/ONVIF");
      expect(catalog["technology.developer.text"], language.code).toContain("REST/gRPC");
      expect(catalog["cta.nist"], language.code).toContain("NIST FRTE");
      expect(catalog["mobile.download"], language.code).toContain("APK");
      expect(catalog["mobile.download"], language.code).toContain("Android");
    }
  });

  it("uses distinct professional Malaysian terminology", () => {
    expect(ms["nav.solutions"]).toBe("Penyelesaian");
    expect(ms["nav.industries"]).toBe("Industri");
    expect(ms["nav.useCases"]).toBe("Kes Penggunaan");
    expect(ms["nav.contact"]).toBe("Hubungi");
    expect(ms["nav.requestDemo"]).toBe("Minta Demo");
    expect(ms["footer.privacy"]).toContain("Dasar Privasi");
    expect(ms["nav.solutions"]).not.toBe(id["nav.solutions"]);
  });

  it("defaults to English, applies Arabic RTL, and persists the selected language", async () => {
    render(<LanguageProvider><Probe /></LanguageProvider>);
    expect(screen.getByTestId("language")).toHaveTextContent("en");
    expect(screen.getByText("Solutions")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Arabic" }));
    await waitFor(() => expect(screen.getByText("الحلول")).toBeInTheDocument());
    expect(screen.getByTestId("language")).toHaveTextContent("ar");
    expect(document.documentElement).toHaveAttribute("lang", "ar");
    expect(document.documentElement).toHaveAttribute("dir", "rtl");
    expect(window.localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe("ar");
  });
});
