import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { FacePlayground } from "@/components/face-playground";
import { NistBenchmarkPanel } from "@/components/nist-benchmarks";
import { useI18n } from "@/lib/i18n";
import { FACE_MODULES, type FaceModule } from "@/lib/face-sandbox";
import type { MessageKey } from "@/lib/i18n/locales/en";

const subtitleKeys = {
  "FACE DETECTION": "face.subtitle.detection",
  "FACE VERIFICATION": "face.subtitle.verification",
  "FACE RECOGNITION": "face.subtitle.recognition",
  "FACE SEARCH": "face.subtitle.search",
  "LIVENESS DETECTION": "face.subtitle.liveness",
  "FACE ATTRIBUTES": "face.subtitle.attributes",
  "DASHBOARD": "face.subtitle.dashboard",
  "MOBILE DEMO": "face.subtitle.mobile",
} satisfies Record<FaceModule, MessageKey>;

export const Route = createFileRoute("/face-live-demo")({
  staticData: { sitemap: true },
  head: () => ({ meta: [
    { title: "Astelytics Face Recognition — Interactive Web Demo" },
    { name: "description", content: "Explore eight face recognition sandbox modules: detection, verification, identification, search, liveness, attributes, session telemetry, and the Android SDK demo." },
    { property: "og:title", content: "Astelytics Face Recognition Web Demo" },
    { property: "og:description", content: "Test real-time face detection, 1:1/1:N verification, passive liveness, and facial attributes directly in your browser." },
    { property: "og:url", content: "https://astelytics.com/face-live-demo" },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
      { property: "og:image", content: "https://astelytics.com/og-image.jpg" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { name: "twitter:image", content: "https://astelytics.com/og-image.jpg" },
  ], links: [{ rel: "canonical", href: "https://astelytics.com/face-live-demo" }] }), component: FaceLiveDemo,
});

function FaceLiveDemo() {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<FaceModule>("FACE DETECTION");
  return <main className="mx-auto max-w-[1440px] px-4 pb-16 sm:px-6">
    <header className="py-4">
      <h1 className="text-3xl font-extrabold leading-tight sm:text-4xl">{t("face.title")}</h1>
      <div className="mt-2 grid" aria-live="polite" aria-atomic="true">
        {FACE_MODULES.map(tab => <p key={tab} aria-hidden={tab !== activeTab} className={`col-start-1 row-start-1 text-sm leading-relaxed text-muted-foreground sm:text-base ${tab === activeTab ? "" : "invisible"}`}>{t(subtitleKeys[tab])}</p>)}
      </div>
    </header>
    <FacePlayground onTabChange={setActiveTab} />
    <div className="mt-10"><NistBenchmarkPanel /></div>
  </main>;
}
