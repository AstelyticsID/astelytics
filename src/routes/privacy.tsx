import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { CONTACT_EMAIL } from "@/lib/contact";
import { useI18n } from "@/lib/i18n";

const url = "https://astelytics.com/privacy";
export const Route = createFileRoute("/privacy")({
  staticData: { sitemap: true },
  head: () => ({ meta: [
    { title: "Privacy Policy & GDPR Compliance — Astelytics" },
    { name: "description", content: "How Astelytics handles web demo portraits, enterprise inquiries, visitor analytics and anti-abuse verification, with privacy rights and deployment options." },
    { property: "og:title", content: "Privacy Policy & GDPR Compliance — Astelytics" },
    { property: "og:description", content: "Privacy, biometric demo data handling, inquiry consent and data sovereignty at Astelytics." },
    { property: "og:type", content: "website" }, { property: "og:url", content: url },
    { name: "twitter:card", content: "summary_large_image" },
      { property: "og:image", content: "https://astelytics.com/og-image.jpg" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { name: "twitter:image", content: "https://astelytics.com/og-image.jpg" },
  ], links: [{ rel: "canonical", href: url }] }),
  component: PrivacyPage,
});

function ContactText({ text }: { text: string }) {
  const parts = text.split(CONTACT_EMAIL);
  return <>{parts.map((part, index) => <span key={index}>{part}{index < parts.length - 1 && <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary underline underline-offset-4">{CONTACT_EMAIL}</a>}</span>)}</>;
}

function PrivacyPage() {
  const { t } = useI18n();
  return <main className="mx-auto max-w-4xl px-6 py-12 sm:py-16">
    <Link to="/" className="inline-flex items-center gap-2 text-sm text-primary"><ArrowLeft className="h-4 w-4 rtl:rotate-180" />{t("privacy.back")}</Link>
    <header className="border-b border-border pb-8"><ShieldCheck className="mt-8 h-8 w-8 text-primary" /><h1 className="mt-5 text-2xl font-extrabold leading-tight break-words hyphens-auto sm:text-4xl">{t("privacy.title")}</h1><p className="mt-4 text-sm text-muted-foreground">{t("privacy.updated")}</p><p className="mt-5 leading-relaxed text-muted-foreground">{t("privacy.intro")}</p></header>
    <div className="space-y-9 py-9 text-sm leading-relaxed text-muted-foreground">
      <section><h2 className="mb-3 text-xl font-semibold text-foreground">{t("privacy.1.title")}</h2><p>{t("privacy.1.text1")}</p><p className="mt-3">{t("privacy.1.text2")}</p></section>
      <section><h2 className="mb-3 text-xl font-semibold text-foreground">{t("privacy.2.title")}</h2><p>{t("privacy.2.text1")}</p><p className="mt-3">{t("privacy.2.text2")}</p></section>
      <section><h2 className="mb-3 text-xl font-semibold text-foreground">{t("privacy.3.title")}</h2><p>{t("privacy.3.text1")}</p><p className="mt-3"><ContactText text={t("privacy.3.text2")} /></p></section>
      <section><h2 className="mb-3 text-xl font-semibold text-foreground">{t("privacy.4.title")}</h2><p>{t("privacy.4.text1")} <a href="https://www.cloudflare.com/privacypolicy/" className="text-primary underline underline-offset-4" rel="noopener noreferrer" target="_blank">Cloudflare</a>.</p></section>
      <section><h2 className="mb-3 text-xl font-semibold text-foreground">{t("privacy.5.title")}</h2><p>{t("privacy.5.text1")}</p><p className="mt-3">{t("privacy.5.text2")} <a href="https://www.cloudflare.com/privacypolicy/" className="text-primary underline underline-offset-4" target="_blank" rel="noopener noreferrer">Cloudflare</a>.</p></section>
      <section><h2 className="mb-3 text-xl font-semibold text-foreground">{t("privacy.6.title")}</h2><p>{t("privacy.6.text1")}</p><p className="mt-3"><ContactText text={t("privacy.6.text2")} /></p></section>
    </div>
  </main>;
}