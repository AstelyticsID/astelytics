import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { CRA_CONTACT, CRA_PRINCIPLES, CRA_REQUIREMENTS, TECHNICAL_STANDARDS } from "@/lib/technology-content";

const title = "EU Cyber Resilience Act & Technical Standards — Astelytics";
const description = "How Astelytics VMS, AI video analytics and biometric solutions align with the EU Cyber Resilience Act, GDPR and video, streaming and security standards.";
export const Route = createFileRoute("/cra-compliance")({
  staticData: { sitemap: true },
  head: () => ({ meta: [
    { title }, { name: "description", content: description },
    { property: "og:title", content: title }, { property: "og:description", content: description },
    { property: "og:type", content: "website" }, { property: "og:url", content: "https://astelytics.com/cra-compliance" },
    { name: "twitter:card", content: "summary_large_image" },
      { property: "og:image", content: "https://astelytics.com/og-image.jpg" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { name: "twitter:image", content: "https://astelytics.com/og-image.jpg" },
  ], links: [{ rel: "canonical", href: "https://astelytics.com/cra-compliance" }] }),
  component: CraPage,
});

function CraPage() {
  const { t } = useI18n();
  const mail = <a href={`mailto:${CRA_CONTACT}`} className="text-primary underline underline-offset-4">{CRA_CONTACT}</a>;
  return <main className="mx-auto max-w-4xl px-6 py-12 sm:py-16">
    <Link to="/" className="inline-flex items-center gap-2 text-sm text-primary"><ArrowLeft className="h-4 w-4 rtl:rotate-180" />{t("privacy.back")}</Link>
    <header className="border-b border-border pb-8"><ShieldCheck className="mt-8 h-8 w-8 text-primary" /><h1 className="mt-5 text-3xl font-extrabold leading-tight sm:text-4xl">CRA & Technical Standards</h1><p className="mt-5 leading-relaxed text-muted-foreground">Alignment statement for Astelytics Enterprise VMS, AI Video Analytics & Biometric Solutions.</p></header>
    <div className="space-y-9 py-9 text-sm leading-relaxed text-muted-foreground">
      <section>
        <h2 className="mb-3 text-xl font-semibold text-foreground">1. EU Cyber Resilience Act (CRA) Alignment Statement</h2>
        <p>Astelytics designs, develops and maintains its products in line with the essential cybersecurity requirements of Regulation (EU) 2024/2847. The measures below apply across on-premise, hybrid and air-gapped deployments.</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">{CRA_PRINCIPLES.map((p) => <div key={p.title} className="rounded-lg border border-border bg-card p-4"><h3 className="font-semibold text-foreground">{p.title}</h3><p className="mt-1">{p.text}</p></div>)}</div>
        <div className="mt-6 overflow-x-auto rounded-lg border border-border"><table className="w-full text-left"><thead className="bg-muted text-foreground"><tr><th className="px-4 py-3 font-semibold">CRA Requirement</th><th className="px-4 py-3 font-semibold">Implementation</th></tr></thead><tbody>{CRA_REQUIREMENTS.map(([r, i]) => <tr key={r} className="border-t border-border"><td className="px-4 py-3 text-foreground">{r}</td><td className="px-4 py-3">{i}</td></tr>)}</tbody></table></div>
        <p className="mt-5">Security questions and vulnerability reports: {mail}.</p>
      </section>
      <section>
        <h2 className="mb-3 text-xl font-semibold text-foreground">2. Technical Standards & Regulatory Compliance</h2>
        <p>The system complies with the current editions of the following, to the extent applicable:</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">{TECHNICAL_STANDARDS.map((g) => <div key={g.group} className="rounded-lg border border-border bg-card p-4"><h3 className="font-semibold text-foreground">{g.group}</h3><ul className="mt-2 list-disc space-y-1 ps-5">{g.items.map((i) => <li key={i}>{i}</li>)}</ul></div>)}</div>
      </section>
    </div>
  </main>;
}
