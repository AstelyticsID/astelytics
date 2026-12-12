import { Link, createFileRoute } from "@tanstack/react-router";
import { Check, Cpu, Globe, Send, Smartphone } from "lucide-react";
import { SdkScenarioVisual } from "@/components/sdk-scenario-visual";
import { ApkDownloadPanel } from "@/components/apk-download-panel";
import { ANDROID_DEMO_LABEL } from "@/lib/android-demo";
import { TELEGRAM_BOT_URL } from "@/lib/mobile-release";
import { PrivacyTrustStrip } from "@/components/privacy-trust-strip";
import { NistBenchmarkPanel } from "@/components/nist-benchmarks";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/mobile-sdk-demo")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Astelytics ID — Android Biometrics Demo" },
      {
        name: "description",
        content:
          "Explore banking, digital government, and investigation demonstration scenarios with face matching and passive liveness detection in the Astelytics ID Android demo app.",
      },
      { property: "og:title", content: "Astelytics ID — Android Biometrics Demo" },
      {
        property: "og:description",
        content:
          "Download the Android demo to experience facial recognition, 1:1/1:N matching, and passive liveness detection on your smartphone.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://astelytics-demo-beacon.lovable.app/mobile-sdk-demo" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://astelytics-demo-beacon.lovable.app/mobile-sdk-demo" }],
  }),
  component: MobileSdkDemo,
});

const scenarios = [
  {
    kind: "bank",
    title: "mobile.bank.title",
    subtitle: "mobile.bank.subtitle",
    items: [
      ["mobile.bank.registration.title", "mobile.bank.registration.text"],
      ["mobile.bank.verification.title", "mobile.bank.verification.text"],
      ["mobile.bank.liveness.title", "mobile.bank.liveness.text"],
      ["mobile.bank.transaction.title", "mobile.bank.transaction.text"],
    ],
  },
  {
    kind: "government",
    title: "mobile.government.title",
    subtitle: "mobile.government.subtitle",
    items: [
      ["mobile.government.identification.title", "mobile.government.identification.text"],
      ["mobile.government.login.title", "mobile.government.login.text"],
      ["mobile.government.liveness.title", "mobile.government.liveness.text"],
      ["mobile.government.approval.title", "mobile.government.approval.text"],
    ],
  },
  {
    kind: "investigation",
    title: "mobile.investigation.title",
    subtitle: "mobile.investigation.subtitle",
    items: [
      ["mobile.investigation.wanted.title", "mobile.investigation.wanted.text"],
      ["mobile.investigation.history.title", "mobile.investigation.history.text"],
      ["mobile.investigation.attributes.title", "mobile.investigation.attributes.text"],
    ],
  },
] as const;

function MobileSdkDemo() {
  const { t, language: locale } = useI18n();
  return (
    <main>
      <section className="mx-auto max-w-7xl px-6 pb-10 pt-12 sm:pt-16">
        <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1.5 font-mono text-[10px] text-primary">
          <Smartphone className="h-3 w-3" />
          {t("mobile.kicker")}
        </span>
        <h1 className="mt-5 text-4xl font-extrabold leading-tight sm:text-5xl">{ANDROID_DEMO_LABEL}</h1>
        <p className="mt-5 max-w-3xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          {t("mobile.subtitle")}
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <a
            href="#download"
            className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-4 py-2 text-sm font-semibold text-primary transition-colors hover:bg-primary/20"
          >
            <Smartphone className="h-4 w-4" />
            {t("mobile.download")}
          </a>
          <a
            href={TELEGRAM_BOT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-sky-400/40 bg-sky-500/10 px-4 py-2 text-sm font-semibold text-sky-400 transition-colors hover:bg-sky-500/20"
          >
            <Send className="h-4 w-4" />
            <span>Telegram Bot (@Astelytics_ID_bot)</span>
            <span className="rounded bg-sky-400/20 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-sky-300">
              iOS / Desktop
            </span>
          </a>
        </div>
        <PrivacyTrustStrip />
      </section>
      <section aria-label={t("mobile.scenariosAria")} className="mx-auto max-w-7xl px-6 pb-12 sm:pb-16">
        <div className="grid items-stretch gap-6 lg:grid-cols-3">
          {scenarios.map((scenario) => (
            <article key={scenario.kind} className="flex min-w-0 flex-col overflow-hidden rounded-lg glass">
              <SdkScenarioVisual kind={scenario.kind} />
              <div className="flex flex-1 flex-col p-6">
                <h2 className="text-xl font-bold leading-snug lg:min-h-20">{t(scenario.title)}</h2>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground lg:min-h-28">{t(scenario.subtitle)}</p>
                <p className="mb-5 mt-6 font-mono text-[10px] font-semibold text-primary">{t("mobile.testLabel")}</p>
                <ul className="space-y-5">
                  {scenario.items.map(([title, description]) => (
                    <li key={title} className="flex items-start gap-3">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <div>
                        <h3 className="text-sm font-semibold">{t(title)}</h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{t(description)}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
        <p className="mt-6 text-center text-xs leading-relaxed text-muted-foreground">{t("mobile.included")}</p>
      </section>
      <div className="mx-auto max-w-7xl px-6 pb-8">
        <NistBenchmarkPanel />
      </div>
      <section className="border-t border-border bg-card">
        <div id="download" className="mx-auto max-w-5xl scroll-mt-24 px-6 py-14 text-center sm:py-16">
          <Smartphone className="mx-auto h-10 w-10 text-primary" />
          <h2 className="mt-5 text-2xl font-bold sm:text-3xl">{t("mobile.tryTitle")}</h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">{t("mobile.tryText")}</p>
          <div className="my-7 flex flex-wrap justify-center gap-x-5 gap-y-3 text-[11px] text-muted-foreground">
            <span className="flex items-center gap-2">
              <Smartphone className="h-4 w-4 text-primary" />
              {t("mobile.android")}
            </span>
            <span className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-primary" />
              astelytics.com
            </span>
            <span className="flex items-center gap-2">
              <Cpu className="h-4 w-4 text-primary" />
              {t("mobile.onDevice")}
            </span>
          </div>
          <ApkDownloadPanel />
          <div className="mt-6 rounded-xl border border-sky-500/30 bg-sky-500/5 p-4 text-center sm:p-5">
            <p className="text-sm font-semibold text-foreground">
              {locale === "ru"
                ? "Нет смартфона на Android? Тестируйте на iPhone, iPad или компьютере"
                : "No Android device? Test on iPhone, iPad, or desktop"}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {locale === "ru"
                ? "Все биометрические проверки доступны в официальном Telegram-боте без установки APK"
                : "All biometric checks are available in the official Telegram bot without installing an APK"}
            </p>
            <a
              href={TELEGRAM_BOT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-2 rounded-lg border border-sky-400/50 bg-sky-500/20 px-4 py-2 text-xs font-semibold text-sky-300 transition-colors hover:bg-sky-500/30"
            >
              <Send className="h-3.5 w-3.5" />
              {locale === "ru"
                ? "Запустить @Astelytics_ID_bot в Telegram →"
                : "Launch @Astelytics_ID_bot in Telegram →"}
            </a>
          </div>
          <Link to="/face-live-demo" className="mt-5 block text-xs leading-relaxed text-primary">
            {t("mobile.webLink")}
          </Link>
        </div>
      </section>
    </main>
  );
}
