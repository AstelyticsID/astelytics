import { createFileRoute, Link } from "@tanstack/react-router";
import { TECHNOLOGY_PILLARS, ARCHITECTURE_FLOW } from "@/lib/technology-content";
import { useEffect, useState } from "react";
import {
  ShieldCheck,
  ScanFace,
  Car,
  Building2,
  Landmark,
  ShoppingBag,
  Server,
  Flame,
  Plane,
  Fence,
  Hotel,
  ArrowRight,
  CheckCircle2,
  Radio,
  Factory,
  Cctv,
  Sparkles,
  Workflow,
} from "lucide-react";
import { DemoForm } from "@/components/demo-form";
import { CorporateContact } from "@/components/corporate-contact";
import { KycShowcase } from "@/components/kyc-showcase";
import { RetailDashboard } from "@/components/retail-dashboard";
import { VmsVideoWall } from "@/components/vms-video-wall";
import { Button } from "@/components/ui/button";
import { DemoFeed } from "@/components/demo-feed";
import { HERO_SCENES, nextHeroScene } from "@/lib/hero-scenes";
import { UvpShowcase } from "@/components/uvp-showcase";
import { UvpCommandConsole } from "@/components/uvp-command-console";
import { FaceDemoLinks } from "@/components/face-demo-links";
import { NistBenchmarkModal } from "@/components/nist-benchmarks";
import { RETAIL_CAMERAS, RETAIL_ROTATION_MS, rotatedRetailCamera, type RetailCamera } from "@/lib/retail-cameras";
import { TrafficShowcase } from "@/components/traffic-showcase";
import { TrafficDashboard } from "@/components/traffic-dashboard";
import { SafeCityPlaylist } from "@/components/safe-city-playlist";
import { useI18n } from "@/lib/i18n";
import { CARD_HIGHLIGHTS, INDUSTRIES } from "@/lib/industries";
import { IndustryModal } from "@/components/industry-modal";
import { INDUSTRY_BANNERS } from "@/lib/industry-banners";
import type { MessageKey } from "@/lib/i18n/locales/en";

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Astelytics — Top NIST Biometrics, VMS & AI Analytics" },
      {
        name: "description",
        content:
          "Real-time video analytics, top NIST-ranked facial recognition, liveness detection, e-KYC, Visual LLM, VMS, PSIM, and Digital Twin.",
      },
      { property: "og:title", content: "Astelytics — Top NIST Biometrics, VMS & AI Analytics" },
      {
        property: "og:description",
        content:
          "Real-time video analytics, top NIST-ranked facial recognition, liveness detection, e-KYC, Visual LLM, VMS, PSIM, and Digital Twin.",
      },
      { property: "og:url", content: "https://astelytics.com/" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:image", content: "https://astelytics.com/og-image.jpg" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { name: "twitter:image", content: "https://astelytics.com/og-image.jpg" },
      { name: "twitter:title", content: "Astelytics — Top NIST Biometrics, VMS & AI Analytics" },
      {
        name: "twitter:description",
        content:
          "Real-time video analytics, top NIST-ranked facial recognition, liveness detection, e-KYC, Visual LLM, VMS, PSIM, and Digital Twin.",
      },
    ],
    links: [{ rel: "canonical", href: "https://astelytics.com/" }],
  }),
  component: Index,
});

const solutions = [
  {
    key: "uvp",
    icon: Building2,
    title: "solution.uvp.label",
    heading: "solution.uvp.heading",
    desc: "solution.uvp.desc",
    items: [
      "solution.uvp.item1",
      "solution.uvp.item2",
      "solution.uvp.item3",
      "solution.uvp.item4",
      "solution.uvp.item5",
    ],
  },
  {
    key: "city",
    icon: ShieldCheck,
    title: "solution.city.label",
    heading: "solution.city.heading",
    desc: "solution.city.desc",
    items: [
      "solution.city.item1",
      "solution.city.item2",
      "solution.city.item3",
      "solution.city.item4",
      "solution.city.item5",
    ],
  },
  {
    key: "bank",
    icon: Landmark,
    title: "solution.bank.label",
    heading: "solution.bank.heading",
    desc: "solution.bank.desc",
    items: [
      "solution.bank.item1",
      "solution.bank.item2",
      "solution.bank.item3",
      "solution.bank.item4",
      "solution.bank.item5",
    ],
  },
  {
    key: "retail",
    icon: ShoppingBag,
    title: "solution.retail.label",
    heading: "solution.retail.heading",
    desc: "solution.retail.desc",
    items: [
      "solution.retail.item1",
      "solution.retail.item2",
      "solution.retail.item3",
      "solution.retail.item4",
      "solution.retail.item5",
    ],
  },
  {
    key: "traffic",
    icon: Car,
    title: "solution.traffic.label",
    heading: "solution.traffic.heading",
    desc: "solution.traffic.desc",
    items: [
      "solution.traffic.item1",
      "solution.traffic.item2",
      "solution.traffic.item3",
      "solution.traffic.item4",
      "solution.traffic.item5",
    ],
  },
] as const;

const pillarIcons = {
  vms: Server,
  streams: Cctv,
  ai: Sparkles,
  biometrics: ScanFace,
  automation: Workflow,
  security: ShieldCheck,
} as const;
const industryIcons = {
  cities: Building2,
  banking: Landmark,
  telecom: Radio,
  retail: ShoppingBag,
  airports: Plane,
  border: Fence,
  energy: Flame,
  manufacturing: Factory,
  hospitality: Hotel,
  infrastructure: ShieldCheck,
} as const;
const HERO_TITLE_KEYS: Record<string, MessageKey> = {
  uvp: "hero.scene.uvp",
  city: "hero.scene.city",
  bank: "hero.scene.bank",
  retail: "hero.scene.retail",
  traffic: "hero.scene.traffic",
};

function Index() {
  const [tab, setTab] = useState(0);
  const [industryIndex, setIndustryIndex] = useState<number | null>(null);
  const { t } = useI18n();
  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <section className="relative">
        <div className="pointer-events-none absolute inset-0 grid-bg" />
        <div className="relative mx-auto grid max-w-7xl gap-8 px-6 pb-12 pt-10 lg:grid-cols-2 lg:gap-14 lg:py-20">
          <div>
            <span className="inline-flex max-w-full items-center gap-2 rounded-md border border-primary/30 bg-primary/10 px-3 py-2 text-[11px] font-medium leading-5 text-primary">
              <span className="h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-primary motion-reduce:animate-none" />
              <span>{t("hero.pill")}</span>
            </span>
            <h1 className="mt-5 max-w-xl text-4xl font-extrabold leading-[1.12] text-foreground sm:text-5xl">
              {t("hero.title")}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground lg:text-lg">
              {t("hero.subtitle")}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="#contact"
                className="inline-flex items-center gap-2 rounded-md bg-primary px-6 py-3 font-semibold text-primary-foreground shadow-glow transition hover:opacity-90"
              >
                {t("hero.request")} <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="#solutions"
                className="rounded-md border border-border px-6 py-3 font-semibold transition hover:border-primary hover:text-primary"
              >
                {t("hero.explore")}
              </a>
            </div>
          </div>
          <LiveFeed />
        </div>
      </section>

      <Section id="solutions" kicker={t("section.solutions.kicker")} title={t("section.solutions.title")}>
        <div
          className="grid grid-cols-2 gap-2 pb-2 sm:grid-cols-3 lg:grid-cols-5"
          role="tablist"
          aria-label={t("section.solutions.kicker")}
        >
          {solutions.map((s, i) => (
            <Button
              variant="outline"
              key={s.key}
              role="tab"
              aria-selected={tab === i}
              onClick={() => setTab(i)}
              className={`h-auto min-h-10 w-full justify-center whitespace-normal break-words rounded-md border px-2 py-2 text-center text-xs leading-tight font-semibold transition sm:text-sm sm:leading-snug ${tab === i ? "border-primary bg-primary/10 text-primary hover:bg-primary/15" : "border-border text-muted-foreground hover:border-primary/40 hover:bg-primary/5 hover:text-foreground"}`}
            >
              {t(s.title)}
            </Button>
          ))}
        </div>
        {(() => {
          const s = solutions[tab] ?? solutions[0];
          const I = s.icon;
          return (
            <div
              key={s.key}
              className="mt-6 grid gap-8 border-t border-border pt-6 animate-in fade-in duration-500 md:grid-cols-2 md:items-start md:min-h-[620px] lg:min-h-[470px] xl:min-h-[430px]"
            >
              <div className="min-w-0">
                {s.key === "retail" ? (
                  <RetailViews />
                ) : s.key === "city" ? (
                  <SafeCityPlaylist />
                ) : (
                  <SolutionMedia k={s.key} />
                )}
              </div>
              <div>
                <div className="grid h-12 w-12 place-items-center rounded-lg bg-primary/10 text-primary">
                  <I className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-2xl font-bold">{t(s.heading)}</h3>
                <p className="mt-3 text-muted-foreground">{t(s.desc)}</p>
                <ul className="mt-5 grid gap-2">
                  {s.items.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-muted-foreground">
                      <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-primary" />
                      {t(item)}
                    </li>
                  ))}
                </ul>
                {s.key === "bank" && (
                  <div className="mt-4 grid gap-2 sm:grid-cols-3">
                    <FaceDemoLinks compact />
                    <NistBenchmarkModal compact />
                  </div>
                )}
                {s.key === "uvp" ? (
                  <UvpCommandConsole />
                ) : s.key === "city" ? (
                  <VmsVideoWall />
                ) : s.key === "retail" ? (
                  <RetailDashboard />
                ) : s.key === "traffic" ? (
                  <TrafficDashboard />
                ) : null}
              </div>
            </div>
          );
        })()}
      </Section>

      <Section id="technology" kicker={t("section.technology.kicker")} title={t("section.technology.title")}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TECHNOLOGY_PILLARS.map(({ key, title, text, tags }) => {
            const I = pillarIcons[key];
            return (
              <div
                key={key}
                className="flex flex-col rounded-xl border border-border bg-card p-6 transition hover:border-primary/50"
              >
                <I className="h-6 w-6 text-primary" />
                <h3 className="mt-4 font-bold">{t(title)}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{t(text)}</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md border border-border bg-muted px-2 py-1 text-[11px] font-medium text-muted-foreground"
                    >
                      {t(tag)}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        <ol className="mt-8 grid gap-3 md:grid-cols-4">
          {ARCHITECTURE_FLOW.map((step, i) => (
            <li
              key={step.title}
              className="relative flex items-center gap-3 rounded-lg border border-border bg-card px-4 py-4"
            >
              <span className="font-mono text-xs font-bold text-primary">{String(i + 1).padStart(2, "0")}</span>
              <div className="min-w-0">
                <span className="text-sm font-semibold">{t(step.title)}</span>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{t(step.text)}</p>
              </div>
              {i < ARCHITECTURE_FLOW.length - 1 && (
                <ArrowRight
                  aria-hidden
                  className="absolute -end-3 top-1/2 z-10 hidden h-4 w-4 -translate-y-1/2 text-primary md:block rtl:rotate-180"
                />
              )}
            </li>
          ))}
        </ol>
        <div className="mt-6 text-center">
          <Link
            to="/cra-compliance"
            className="inline-flex items-center gap-2 text-sm text-primary underline-offset-4 hover:underline"
          >
            {t("technology.craLink")}
            <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </Link>
        </div>
      </Section>

      <Section id="industries" kicker={t("section.industries.kicker")} title={t("section.industries.title")}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {INDUSTRIES.map(({ key, name, useCases }, idx) => {
            const I = industryIcons[key];
            return (
              <article
                key={key}
                onClick={() => setIndustryIndex(idx)}
                className="ind-card group relative flex min-w-0 cursor-pointer flex-col overflow-hidden rounded-lg glass p-5 text-start transition duration-300 hover:border-primary hover:shadow-glow"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-lg border border-primary/20 bg-primary/10">
                    <I className="h-5 w-5 text-primary" />
                  </span>
                  <span className="mt-1 min-w-0 break-words text-end font-mono text-[9px] text-primary/70">
                    {t(INDUSTRY_BANNERS[key].tag)}
                  </span>
                </div>
                <h3 className="mt-5 text-sm font-semibold leading-relaxed">{t(name)}</h3>
                <ul className="mt-3 grid flex-1 content-start gap-1.5">
                  {useCases.slice(0, CARD_HIGHLIGHTS).map((u) => (
                    <li key={u} className="flex items-start gap-1.5 text-xs text-muted-foreground">
                      <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-primary" />
                      {t(u)}
                    </li>
                  ))}
                </ul>
                <div className="mt-4 inline-flex items-center gap-1.5 self-start text-xs font-medium text-primary underline-offset-4 group-hover:underline">
                  {t("industry.more")}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
                </div>
              </article>
            );
          })}
        </div>
        <IndustryModal index={industryIndex} onIndexChange={setIndustryIndex} />
      </Section>

      <Section id="contact" kicker={t("section.contact.kicker")} title={t("section.contact.title")}>
        <div className="grid gap-8 lg:grid-cols-12 lg:items-stretch">
          <div className="min-w-0 lg:col-span-5">
            <CorporateContact />
          </div>
          <div className="min-w-0 lg:col-span-7">
            <DemoForm />
          </div>
        </div>
      </Section>
    </div>
  );
}

function Section({
  id,
  kicker,
  title,
  children,
}: {
  id: string;
  kicker: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-20 border-t border-border">
      <div className="mx-auto max-w-7xl px-6 py-24">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary">{kicker}</p>
        <h2 className="mt-3 max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">{title}</h2>
        <div className="mt-12">{children}</div>
      </div>
    </section>
  );
}

function LiveFeed() {
  const [i, setI] = useState(0);
  const { t } = useI18n();
  const scene = HERO_SCENES[i] ?? HERO_SCENES[0];
  const sceneTitleKey = HERO_TITLE_KEYS[scene.key] ?? "hero.scene.uvp";
  useEffect(() => {
    const timer = window.setTimeout(() => setI(nextHeroScene(i)), scene.duration);
    return () => window.clearTimeout(timer);
  }, [i, scene.duration]);
  return (
    <div
      className="min-w-0 self-center rounded-lg glass p-3 shadow-glow"
      aria-label="Platform showcase carousel"
      dir="ltr"
    >
      <div className="flex min-h-10 items-center justify-between gap-2 px-1 pb-3 font-mono text-[10px] text-muted-foreground">
        <span className="min-w-0">
          <span className="text-primary">{scene.camera}</span> · {t(sceneTitleKey)}
        </span>
        <div className="flex shrink-0 gap-1">
          {HERO_SCENES.map((item, n) => (
            <Button
              key={item.key}
              variant="ghost"
              aria-label={`Show ${t(HERO_TITLE_KEYS[item.key] ?? "hero.scene.uvp")}`}
              aria-pressed={n === i}
              onClick={() => setI(n)}
              className={`h-6 w-5 min-w-0 px-0 ${n === i ? "text-primary" : "text-muted-foreground"}`}
            >
              <span className={`h-1.5 w-3 rounded-full ${n === i ? "bg-primary" : "bg-muted-foreground/40"}`} />
            </Button>
          ))}
        </div>
      </div>
      <div key={scene.key} className="animate-in fade-in duration-500 motion-reduce:animate-none">
        <SolutionMedia k={scene.key} />
      </div>
      <div className="flex justify-between gap-2 pt-3 font-mono text-[9px] text-muted-foreground">
        <span>{t("hero.demo")}</span>
        <span className="text-primary">
          {String(i + 1).padStart(2, "0")} / {String(HERO_SCENES.length).padStart(2, "0")}
        </span>
      </div>
    </div>
  );
}

function RetailViews() {
  const [camera, setCamera] = useState<RetailCamera>("retail");
  const [manuallySelected, setManuallySelected] = useState(false);
  useEffect(() => {
    if (manuallySelected) return;
    const timer = window.setTimeout(
      () => setCamera((current) => rotatedRetailCamera(current, RETAIL_ROTATION_MS, false)),
      RETAIL_ROTATION_MS,
    );
    return () => window.clearTimeout(timer);
  }, [camera, manuallySelected]);
  return (
    <div
      className="retail-camera-frame @container relative aspect-video w-full overflow-hidden rounded-lg bg-secondary"
      data-retail-camera={camera}
      dir="ltr"
    >
      <div key={camera} className="animate-in fade-in duration-500 motion-reduce:animate-none">
        <SolutionMedia k={camera} />
      </div>
      <div
        className="retail-camera-bar absolute left-2 right-2 top-2 z-10 flex items-center gap-2 rounded-sm border border-border bg-background/85 px-2 py-1 backdrop-blur-md"
        role="group"
        aria-label="Retail cameras"
      >
        <span className="retail-camera-badge shrink-0 font-mono text-[9px] text-primary">
          {camera === "retail" ? "CAM-03" : "CAM-04"} · DEMO
        </span>
        <div className="flex min-w-0 flex-1 gap-1">
          {RETAIL_CAMERAS.map((item) => (
            <Button
              key={item.key}
              variant="ghost"
              aria-label={`${item.id} · ${item.label}`}
              title={`${item.id} · ${item.label}`}
              aria-pressed={camera === item.key}
              className={`retail-camera-pill h-7 min-w-0 flex-1 px-1.5 font-mono text-[9px] ${camera === item.key ? "bg-primary/15 text-primary" : "text-muted-foreground"}`}
              onClick={() => {
                setCamera(item.key);
                setManuallySelected(true);
              }}
            >
              <span>{item.id}</span>
              <span className="retail-camera-detail"> · {item.label}</span>
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}

function SolutionMedia({ k }: { k: string }) {
  return (
    <div data-media-viewport={k} dir="ltr" className="aspect-video w-full overflow-hidden rounded-lg bg-secondary">
      {k === "uvp" ? (
        <UvpShowcase />
      ) : k === "bank" ? (
        <KycShowcase compact />
      ) : k === "traffic" ? (
        <TrafficShowcase />
      ) : (
        <DemoFeed source={k} />
      )}
    </div>
  );
}
