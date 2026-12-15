import { useState, type MouseEvent } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { Check, ChevronDown, Globe, Mail, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { CONTACT_EMAIL } from "@/lib/contact";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { useI18n } from "@/lib/i18n";
import { ANDROID_DEMO_LABEL } from "@/lib/android-demo";
import { TELEGRAM_BOT_URL, TELEGRAM_BOT_HANDLE } from "@/lib/mobile-release";
import { LANGUAGES } from "@/lib/i18n/languages";
import type { MessageKey } from "@/lib/i18n/locales/en";

function AstelyticsLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="130 95 252 295" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="astLogoCyan" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="50%" stopColor="#00E5FF" />
          <stop offset="100%" stopColor="#2DD4BF" />
        </linearGradient>
        <radialGradient id="astLogoLens" cx="38%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#7DD3FC" stopOpacity="0.9" />
          <stop offset="28%" stopColor="#0284C7" />
          <stop offset="68%" stopColor="#0B1324" />
          <stop offset="100%" stopColor="#04070D" />
        </radialGradient>
        <filter id="astLogoGlow" x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g
        filter="url(#astLogoGlow)"
        stroke="url(#astLogoCyan)"
        strokeWidth="3.2"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polygon points="236,112 276,112 360,378 314,378 295,318 217,318 198,378 152,378" />
        <polyline points="236,112 140,214 152,378" />
        <polyline points="276,112 372,214 360,378" />
        <line x1="140" y1="214" x2="210" y2="208" />
        <line x1="372" y1="214" x2="302" y2="208" />
        <line x1="140" y1="214" x2="198" y2="378" />
        <line x1="372" y1="214" x2="314" y2="378" />
        <line x1="236" y1="112" x2="276" y2="184" />
        <line x1="276" y1="112" x2="236" y2="184" />
        <line x1="217" y1="318" x2="295" y2="318" />
        <line x1="152" y1="378" x2="256" y2="308" />
        <line x1="360" y1="378" x2="256" y2="308" />
      </g>
      <g filter="url(#astLogoGlow)" fill="#38BDF8">
        <circle cx="236" cy="112" r="6.5" />
        <circle cx="276" cy="112" r="6.5" />
        <circle cx="140" cy="214" r="6" />
        <circle cx="372" cy="214" r="6" />
        <circle cx="152" cy="378" r="6.5" />
        <circle cx="198" cy="378" r="6.5" />
        <circle cx="314" cy="378" r="6.5" />
        <circle cx="360" cy="378" r="6.5" />
        <circle cx="217" cy="318" r="5.5" />
        <circle cx="295" cy="318" r="5.5" />
      </g>
      <g transform="translate(256, 246)">
        <circle r="50" fill="#060A12" stroke="#38BDF8" strokeWidth="3.5" filter="url(#astLogoGlow)" />
        <circle r="41" fill="#0F172A" stroke="#7DD3FC" strokeWidth="1.2" />
        <circle r="33" fill="url(#astLogoLens)" stroke="#00E5FF" strokeWidth="1.8" />
        <circle r="16" fill="#04070D" stroke="#38BDF8" strokeWidth="1" />
        <circle cx="-11" cy="-11" r="6" fill="#E0F2FE" opacity="0.85" />
        <circle cx="10" cy="12" r="3" fill="#38BDF8" opacity="0.7" />
      </g>
    </svg>
  );
}

const sections: Array<{ hash: string; key: MessageKey }> = [
  { hash: "solutions", key: "nav.solutions" },
  { hash: "technology", key: "nav.technology" },
  { hash: "industries", key: "nav.industries" },
  { hash: "contact", key: "nav.contact" },
];

export function LanguageSwitcher({ mobile = false }: { mobile?: boolean }) {
  const { language, setLanguage, t } = useI18n();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          aria-label={t("language.select")}
          className={`${mobile ? "w-full" : "shrink-0"} h-9 gap-1.5 border-border bg-background/60 px-2.5 font-mono text-xs font-normal hover:border-primary/50 hover:bg-primary/5`}
        >
          <Globe className="h-3.5 w-3.5 text-primary" />
          {language.toUpperCase()}
          <ChevronDown className="h-3 w-3 text-muted-foreground" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="grid w-[360px] max-w-[calc(100vw-24px)] grid-cols-2 gap-1 border-primary/25 bg-popover/95 p-2 backdrop-blur-xl"
      >
        {LANGUAGES.map((item) => (
          <DropdownMenuItem
            key={item.code}
            onSelect={() => setLanguage(item.code)}
            className="flex min-w-0 cursor-pointer items-center justify-between gap-2 px-2.5 py-2.5"
          >
            <span className="min-w-0">
              <span className="block whitespace-nowrap text-xs">{item.name}</span>
              <span className="mt-0.5 block font-mono text-[9px] uppercase text-muted-foreground">{item.code}</span>
            </span>
            {language === item.code && <Check className="h-3.5 w-3.5 shrink-0 text-primary" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [demosOpen, setDemosOpen] = useState(false);
  const location = useLocation();
  const { t } = useI18n();

  function handleSectionClick(event: MouseEvent<HTMLAnchorElement>, hash: string) {
    setOpen(false);
    if (location.pathname !== "/") return;
    event.preventDefault();
    document.getElementById(hash)?.scrollIntoView({ behavior: "smooth", block: "start" });
    if (window.location.hash !== `#${hash}`) window.history.replaceState(null, "", `#${hash}`);
  }

  function navLinks() {
    return sections.map((section) => (
      <Link
        key={section.hash}
        to="/"
        hash={section.hash}
        activeOptions={{ exact: true, includeHash: true }}
        activeProps={{ className: "text-primary" }}
        onClick={(event) => handleSectionClick(event, section.hash)}
        className="whitespace-nowrap transition-colors hover:text-primary"
      >
        {t(section.key)}
      </Link>
    ));
  }

  const biometricsButton = (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="h-9 gap-1.5 border-primary/30 bg-primary/5 px-2.5 text-xs font-medium text-foreground hover:border-primary/60 hover:bg-primary/10 hover:text-primary"
        >
          <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
          <span>{t("nav.faceDemo")}</span>
          <ChevronDown className="h-3 w-3 text-muted-foreground" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="max-w-[calc(100vw-24px)] border-primary/25 bg-popover/95 backdrop-blur-xl"
      >
        <DropdownMenuItem asChild>
          <Link to="/face-live-demo" onClick={() => setOpen(false)} className="flex flex-col items-start gap-1 py-3">
            <span>{t("demo.web")}</span>
            <span className="text-[10px] text-muted-foreground">{t("demo.webDescription")}</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to="/mobile-sdk-demo" onClick={() => setOpen(false)} className="flex flex-col items-start gap-1 py-3">
            <span className="font-medium text-foreground">Android APK</span>
            <span className="text-[10px] text-muted-foreground">{t("demo.mobileDescription")}</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <a
            href={TELEGRAM_BOT_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className="flex flex-col items-start gap-1 py-3"
          >
            <span className="flex items-center gap-1.5 font-medium text-foreground">
              <span>{t("telegram.title")}</span>
              <span className="rounded bg-sky-500/15 px-1 py-0.5 font-mono text-[9px] font-semibold text-sky-400">
                iOS · PC
              </span>
            </span>
            <span className="text-[10px] text-muted-foreground">
              {t("telegram.description")} ({TELEGRAM_BOT_HANDLE})
            </span>
          </a>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  const requestDemo = (
    <Link to="/" hash="contact" onClick={(event) => handleSectionClick(event, "contact")}>
      {t("nav.requestDemo")}
    </Link>
  );

  return (
    <header className="sticky top-0 z-40 glass border-x-0 border-t-0">
      <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-3 py-4 xl:flex xl:justify-between lg:gap-3 lg:px-6">
        <Link to="/" className="flex shrink-0 items-center gap-2.5" onClick={() => setOpen(false)}>
          <AstelyticsLogo className="h-8 w-8 shrink-0 md:h-8 md:w-8 lg:h-9 lg:w-9" />
          <span className="text-2xl font-extrabold tracking-tight">Astelytics</span>
        </Link>
        <nav
          aria-label="Main navigation"
          className="hidden min-w-0 items-center gap-2 whitespace-nowrap text-sm text-muted-foreground xl:flex xl:gap-5"
        >
          {navLinks()}
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          <div className="hidden sm:block">{biometricsButton}</div>
          <div className="hidden xl:block">
            <LanguageSwitcher />
          </div>
          <ThemeToggle />
          <Button
            asChild
            className="hidden shrink-0 whitespace-nowrap px-4 text-sm font-semibold shadow-glow sm:inline-flex"
          >
            {requestDemo}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="xl:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-navigation"
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </Button>
        </div>
      </div>
      {open && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="flex flex-col gap-5 border-t border-border px-6 py-6 text-sm text-muted-foreground xl:hidden"
        >
          <LanguageSwitcher mobile />
          {navLinks()}
          <div className="pt-2">
            <Button
              variant="outline"
              aria-expanded={demosOpen}
              aria-controls="mobile-face-demos"
              className="w-full justify-between border-primary/30 bg-primary/5 py-3 text-sm font-medium text-foreground hover:bg-primary/10"
              onClick={() => setDemosOpen(!demosOpen)}
            >
              <span className="inline-flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
                <span>{t("nav.faceDemo")}</span>
              </span>
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            </Button>
            <div
              id="mobile-face-demos"
              className={`grid transition-all duration-200 motion-reduce:transition-none ${demosOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
              inert={!demosOpen}
            >
              <div className="overflow-hidden">
                <div className="mt-3 flex flex-col gap-3 border-l border-primary/30 pl-4">
                  <Link to="/face-live-demo" onClick={() => setOpen(false)}>
                    {t("demo.web")}
                    <span className="mt-1 block text-[10px] text-muted-foreground">{t("demo.webDescription")}</span>
                  </Link>
                  <Link to="/mobile-sdk-demo" onClick={() => setOpen(false)}>
                    <span className="font-medium text-foreground">Android APK</span>
                    <span className="mt-1 block text-[10px] text-muted-foreground">{t("demo.mobileDescription")}</span>
                  </Link>
                  <a href={TELEGRAM_BOT_URL} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}>
                    <span className="flex items-center gap-1.5 font-medium text-foreground">
                      <span>{t("telegram.title")}</span>
                      <span className="rounded bg-sky-500/15 px-1 py-0.5 font-mono text-[9px] font-semibold text-sky-400">
                        iOS · PC
                      </span>
                    </span>
                    <span className="mt-1 block text-[10px] text-muted-foreground">
                      {t("telegram.description")}
                    </span>
                  </a>
                </div>
              </div>
            </div>
          </div>
          <Button asChild className="h-auto w-full py-3 font-semibold shadow-glow">
            {requestDemo}
          </Button>
        </nav>
      )}
    </header>
  );
}

export function SiteFooter() {
  const { t } = useI18n();
  return (
    <footer className="border-t border-border">
      <nav aria-label="Product guides" lang="en" dir="ltr" className="mx-auto flex max-w-7xl flex-wrap justify-center gap-x-6 gap-y-3 border-b border-border px-6 py-5 text-xs text-muted-foreground">
        <Link to="/vms" className="hover:text-primary">VMS Software</Link>
        <Link to="/facial-recognition-sdk" className="hover:text-primary">Facial Recognition SDK</Link>
        <Link to="/liveness-detection" className="hover:text-primary">Liveness Detection</Link>
        <Link to="/video-analytics" className="hover:text-primary">AI Video Analytics</Link>
      </nav>
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-6 py-8 text-xs text-muted-foreground xl:flex-row">
        <div className="flex items-center gap-2">
          <AstelyticsLogo className="h-6 w-6 shrink-0" />
          <span>{t("footer.copyright", { year: new Date().getFullYear() })}</span>
        </div>
        <nav aria-label="Footer navigation" className="flex shrink-0 flex-wrap justify-center gap-x-6 gap-y-3">
          <Link to="/face-live-demo" className="transition-opacity hover:opacity-80">
            {t("footer.web")}
          </Link>
          <Link to="/mobile-sdk-demo" className="transition-opacity hover:opacity-80">
            {ANDROID_DEMO_LABEL}
          </Link>
          <Link to="/privacy" className="transition-opacity hover:opacity-80">
            {t("footer.privacy")}
          </Link>
          <Link to="/cra-compliance" className="transition-opacity hover:opacity-80">
            {t("footer.cra")}
          </Link>
          <a href={`mailto:${CONTACT_EMAIL}`} className="flex items-center gap-2 transition-opacity hover:opacity-80">
            <Mail className="h-4 w-4" />
            {CONTACT_EMAIL}
          </a>
        </nav>
      </div>
    </footer>
  );
}
