import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { PRODUCT_PAGES, type ProductPageId } from "@/lib/product-pages";
import { TELEGRAM_BOT_URL } from "@/lib/mobile-release";

const productIds = Object.keys(PRODUCT_PAGES) as ProductPageId[];

export function ProductPage({ id }: { id: ProductPageId }) {
  const page = PRODUCT_PAGES[id];
  return (
    <main lang="en" dir="ltr" className="mx-auto max-w-7xl px-6 py-10 sm:py-16">
      <nav aria-label="Breadcrumb" className="mb-8 text-xs text-muted-foreground">
        <Link to="/" className="hover:text-primary">Astelytics</Link>
        <span className="mx-3" aria-hidden="true">/</span>
        <span>{page.label}</span>
      </nav>
      <header className="grid items-center gap-10 border-b border-border pb-12 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="min-w-0">
          <p className="mb-5 text-xs font-semibold uppercase tracking-widest text-primary">Product overview · Evaluation guide</p>
          <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl">{page.heading}</h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">{page.intro}</p>
          <div className="mt-6 flex flex-wrap gap-2">{page.tags.map(tag => <span key={tag} className="rounded-full border border-border px-3 py-1.5 text-xs">{tag}</span>)}</div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to={page.biometric ? "/face-live-demo" : "/"} {...(page.biometric ? {} : { hash: "solutions" })} className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground">
              {page.biometric ? "Try the web demo" : "Explore the platform demo"}<ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/" hash="contact" className="inline-flex items-center gap-2 rounded-lg border border-border px-5 py-3 text-sm font-semibold hover:border-primary">Request Demo<ArrowUpRight className="h-4 w-4" /></Link>
          </div>
        </div>
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <img src="/og-image.jpg" alt="Astelytics visual intelligence platform" width={1200} height={630} fetchPriority="high" className="h-auto w-full" />
          <div className="border-t border-border px-5 py-4 text-xs leading-relaxed text-muted-foreground">Explore the experience. Validate the requirements. Plan your deployment.</div>
        </div>
      </header>
      <div className="grid gap-12 py-12 lg:grid-cols-[230px_minmax(0,1fr)]">
        <aside>
          <nav aria-label="On this page" className="rounded-xl border border-border bg-card p-5 lg:sticky lg:top-24">
            <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-primary">On this page</p>
            <ol className="space-y-3 text-sm text-muted-foreground">{page.sections.map(([heading], index) => <li key={heading}><a href={`#section-${index + 1}`} className="hover:text-primary">{heading}</a></li>)}</ol>
          </nav>
        </aside>
        <article className="min-w-0 max-w-3xl space-y-10">
          {page.sections.map(([heading, text], index) => <section id={`section-${index + 1}`} key={heading} className="scroll-mt-28">
            <p className="mb-2 text-xs font-medium text-primary">0{index + 1}</p>
            <h2 className="text-2xl font-semibold tracking-tight">{heading}</h2>
            <p className="mt-4 leading-7 text-muted-foreground">{text}</p>
          </section>)}
          <section className="border-t border-border pt-8">
            <h2 className="text-2xl font-semibold">Common evaluation questions</h2>
            <div className="mt-5 space-y-5">{page.faqs.map(([question, answer]) => <div key={question}><h3 className="font-semibold">{question}</h3><p className="mt-2 leading-7 text-muted-foreground">{answer}</p></div>)}</div>
          </section>
          <section className="rounded-xl border border-primary/30 bg-primary/5 p-6 sm:p-8">
            <h2 className="text-2xl font-semibold">See it in context</h2>
            <p className="mt-3 leading-relaxed text-muted-foreground">Start with a demonstration, then share your environment and evaluation goals. Review the privacy notice before submitting personal data.</p>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-4 text-sm font-semibold text-primary">
              <Link to="/" hash="contact">Request Demo →</Link>
              {page.biometric ? <><Link to="/face-live-demo">Web demo →</Link><Link to="/mobile-sdk-demo">Android APK →</Link><a href={TELEGRAM_BOT_URL} target="_blank" rel="noopener noreferrer">Telegram Bot ↗</a></> : <Link to="/" hash="solutions">Platform demonstration →</Link>}
              <Link to="/privacy">Privacy notice →</Link>
            </div>
          </section>
        </article>
      </div>
      <section className="border-t border-border pt-8">
        <h2 className="mb-5 text-xl font-semibold">Related product guides</h2>
        <div className="grid gap-3 sm:grid-cols-3">{productIds.filter(other => other !== id).map(other => <Link key={other} to={`/${other}`} className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card p-5 font-medium hover:border-primary"><span>{PRODUCT_PAGES[other].label}</span><ArrowUpRight className="h-4 w-4 shrink-0 text-primary" /></Link>)}</div>
      </section>
    </main>
  );
}