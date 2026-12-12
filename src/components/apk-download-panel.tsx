import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Check, Copy, Download, FileScan, ScanFace, ShieldAlert, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { ANDROID_DEMO_FEATURES, ANDROID_DEMO_LABEL } from "@/lib/android-demo";
import { MOBILE_APK_URL } from "@/lib/mobile-release";

const ICONS = [ScanFace, ShieldAlert, Users, FileScan];

const FEATURE_TITLES: Record<string, { ru: string; en: string }> = {
  "Active & Passive Liveness": {
    ru: "Активный и пассивный Liveness",
    en: "Active & Passive Liveness",
  },
  "Deepfake Defense": {
    ru: "Защита от дипфейков",
    en: "Deepfake Defense",
  },
  "1:1 & 1:N Face Matching": {
    ru: "Сравнение лиц 1:1 и 1:N",
    en: "1:1 & 1:N Face Matching",
  },
  "Document Capture & OCR": {
    ru: "Распознавание документов и OCR",
    en: "Document Capture & OCR",
  },
};

/** QR code, copy link and direct download for the APK hosted on the site's CDN. */
export function ApkDownloadPanel() {
  const { t, language: locale } = useI18n();
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(MOBILE_APK_URL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable */
    }
  }

  return (
    <div className="grid gap-8 rounded-2xl border border-primary/30 bg-background/60 p-6 text-start shadow-[0_0_60px_-20px_var(--primary)] backdrop-blur-xl sm:p-8 md:grid-cols-[auto_minmax(0,1fr)] md:items-center">
      <div className="relative mx-auto w-fit">
        <div className="absolute -inset-2 rounded-3xl border border-primary/40 animate-pulse" aria-hidden="true" />
        <div className="relative overflow-hidden rounded-2xl bg-white p-4">
          <QRCodeSVG
            value={MOBILE_APK_URL}
            size={190}
            level="M"
            bgColor="#ffffff"
            fgColor="#000000"
            marginSize={1}
            title={`${ANDROID_DEMO_LABEL} APK`}
          />
          <span
            className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-primary shadow-[0_0_12px_var(--primary)] animate-[sdk-qr_2.4s_ease-in-out_infinite]"
            aria-hidden="true"
          />
        </div>
        <p className="mt-3 text-center font-mono text-[10px] text-primary">
          {locale === "ru" ? "СКАНИРОВАТЬ · ANDROID APK" : "SCAN · ANDROID APK"}
        </p>
      </div>
      <div className="min-w-0">
        <p className="font-mono text-[10px] tracking-widest text-primary">
          {locale === "ru" ? "ANDROID · НА УСТРОЙСТВЕ" : "ANDROID · ON-DEVICE"}
        </p>
        <h3 className="mt-2 text-xl font-bold">{ANDROID_DEMO_LABEL}</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t("android.subtitle")}</p>
        <p className="mt-5 text-xs font-semibold uppercase tracking-wider">{t("android.testHeading")}</p>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {ANDROID_DEMO_FEATURES.map((f, i) => {
            const I = ICONS[i] ?? ScanFace;
            const localizedTitle = FEATURE_TITLES[f.title]?.[locale === "ru" ? "ru" : "en"] ?? f.title;
            return (
              <li key={f.title} className="flex min-w-0 gap-2 rounded-lg border border-border bg-secondary/20 p-2.5">
                <I className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span className="min-w-0">
                  <span className="block text-xs font-semibold">{localizedTitle}</span>
                  <span className="mt-0.5 block text-[11px] leading-snug text-muted-foreground">{t(f.text)}</span>
                </span>
              </li>
            );
          })}
        </ul>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          <Button asChild size="lg" className="h-auto min-h-12 whitespace-normal px-6 py-3 font-semibold shadow-glow">
            <a href={MOBILE_APK_URL} download="Astelytics-ID.apk">
              <Download className="shrink-0" />
              {t("mobile.download")}
            </a>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={copy}
            className="h-auto min-h-12 border-primary/40"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
            {copied ? t("android.copied") : t("android.copy")}
          </Button>
        </div>
      </div>
    </div>
  );
}
