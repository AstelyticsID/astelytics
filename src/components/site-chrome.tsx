import { useState, type MouseEvent, type SVGProps } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { Check, Globe, Menu, Moon, Sun, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ANDROID_DEMO_LABEL } from "@/lib/android-demo";
import { LANGUAGES, useI18n } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";

export function AstelyticsLogo({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="130 95 252 295"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Astelytics logo"
      {...props}
    >
      <defs>
        <linearGradient id="astLogoCyan" x1="160" y1="360" x2="350" y2="130" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#00d8b4" />
          <stop offset="50%" stopColor="#00ffb4" />
          <stop offset="100%" stopColor="#38bdf8" />
        </linearGradient>
        <linearGradient id="astLogoLens" x1="210" y1="210" x2="300" y2="300" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#00ffb4" stopOpacity="0.2" />
        </linearGradient>
        <filter id="astLogoGlow" x="110" y="75" width="292" height="335" filterUnits="userSpaceOnUse">
          <feGaussianBlur stdDeviation="6" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* Outer Hexagon / Frame */}
      <path
        d="M256 110 L350 164 V272 L256 326 L162 272 V164 Z"
        stroke="url(#astLogoCyan)"
        strokeWidth="10"
        strokeLinejoin="round"
        strokeLinecap="round"
        filter="url(#astLogoGlow)"
      />

      {/* Stylized 'A' Chevron Peak */}
      <path
        d="M196 286 L256 142 L316 286"
        stroke="url(#astLogoCyan)"
        strokeWidth="12"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Crossbar / Visual Scan Line */}
      <path d="M214 246 H298" stroke="url(#astLogoCyan)" strokeWidth="8" strokeLinecap="round" opacity="0.9" />

      {/* Target Reticle / Core Sensor */}
      <circle cx="256" cy="218" r="14" stroke="#38bdf8" strokeWidth="5" fill="url(#astLogoLens)" />
      <circle cx="256" cy="218" r="4" fill="#00ffb4" />

      {/* Corner Tech Ticks */}
      <path d="M256 126 V138" stroke="#00ffb4" strokeWidth="4" strokeLinecap="round" />
      <path d="M334 263 L324 257" stroke="#00ffb4" strokeWidth="4" strokeLinecap="round" />
      <path d="M178 263 L188 257" stroke="#00ffb4" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

const sections = [
  { hash: "solutions", key: "nav.solutions" },
  { hash: "technology", key: "nav.technology" },
  { hash: "industries", key: "nav.industries" },
  { hash: "contact", key: "nav.contact" },
];

function LanguageSwitcher() {
  const { language, setLanguage } = useI18n();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="h-8 gap-1 border-primary/20 bg-background/50 px-2 text-xs font-medium text-foreground hover:border-primary/40 hover:bg-background/80"
          aria-label="Select language"
        >
          <Globe className="h-3.5 w-3.5 text-primary" />
          <span className="font-mono uppercase">{language}</span>
          <span className="text-[10px] text-muted-foreground">▾</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="grid max-h-[80vh] w-72 grid-cols-2 gap-1 overflow-y-auto border-primary/25 bg-popover/95 p-2 backdrop-blur-xl"
      >
        {LANGUAGES.map((item) => (
          <DropdownMenuItem
            key={item.code}
            onClick={() => setLanguage(item.code)}
            className={`flex items-center justify-between rounded px-2 py-1.5 text-xs ${
              language === item.code ? "bg-primary/15 font-medium text-primary" : "text-foreground"
            }`}
          >
            <span className="truncate">
              <span className="block truncate font-medium">{item.label}</span>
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

  function navLinks(mobile = false) {
    return sections.flatMap((section) => [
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
      </Link>,
      ...(section.hash === "contact"
        ? [
            mobile ? (
              <div key="face-demos">
                <Button
                  variant="ghost"
                  aria-expanded={demosOpen}
                  aria-controls="mobile-face-demos"
                  className="h-auto justify-start whitespace-nowrap p-0 text-sm font-normal text-muted-foreground hover:bg-transparent hover:text-primary"
                  onClick={() => setDemosOpen(!demosOpen)}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <span>{t("nav.faceDemo")}</span>
                    <span className="inline-flex items-center gap-1 rounded border border-primary/40 bg-primary/10 px-1.5 py-0.5 font-mono text-[9px] font-semibold tracking-wider text-primary shadow-[0_0_8px_rgba(0,255,180,0.15)]">
                      <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                      LIVE
                    </span>
                    <span className="text-[10px] text-muted-foreground">▾</span>
                  </span>
                </Button>
                <div
                  id="mobile-face-demos"
                  className={`grid transition-all duration-200 motion-reduce:transition-none ${demosOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
                  inert={!demosOpen}
                >
                  <div className="overflow-hidden">
                    <div className="mt-4 flex flex-col gap-4 border-l border-primary/30 pl-4">
                      <Link to="/face-live-demo" onClick={() => setOpen(false)}>
                        {t("demo.web")}
                        <span className="mt-1 block text-[10px]">{t("demo.webDescription")}</span>
                      </Link>
                      <Link to="/mobile-sdk-demo" onClick={() => setOpen(false)}>
                        {ANDROID_DEMO_LABEL}
                        <span className="mt-1 block text-[10px]">{t("demo.mobileDescription")}</span>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <DropdownMenu key="face-demos">
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="h-auto justify-start whitespace-nowrap p-0 text-sm font-normal text-muted-foreground hover:bg-transparent hover:text-primary"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <span>{t("nav.faceDemo")}</span>
                      <span className="inline-flex items-center gap-1 rounded border border-primary/40 bg-primary/10 px-1.5 py-0.5 font-mono text-[9px] font-semibold tracking-wider text-primary shadow-[0_0_8px_rgba(0,255,180,0.15)]">
                        <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                        LIVE
                      </span>
                      <span className="text-[10px] text-muted-foreground">▾</span>
                    </span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="start"
                  className="max-w-[calc(100vw-24px)] border-primary/25 bg-popover/95 backdrop-blur-xl"
                >
                  <DropdownMenuItem asChild>
                    <Link
                      to="/face-live-demo"
                      onClick={() => setOpen(false)}
                      className="flex flex-col items-start gap-1 py-3"
                    >
                      <span>{t("demo.web")}</span>
                      <span className="text-[10px] text-muted-foreground">{t("demo.webDescription")}</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link
                      to="/mobile-sdk-demo"
                      onClick={() => setOpen(false)}
                      className="flex flex-col items-start gap-1 py-3"
                    >
                      <span>{ANDROID_DEMO_LABEL}</span>
                      <span className="text-[10px] text-muted-foreground">{t("demo.mobileDescription")}</span>
                    </Link>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ),
          ]
        : []),
    ]);
  }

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
          <span className="font-display text-2xl font-bold tracking-tight text-foreground transition-colors hover:text-primary sm:text-2xl">
            Astelytics
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav
          aria-label="Desktop navigation"
          className="hidden xl:flex items-center gap-3 text-xs font-medium text-muted-foreground 2xl:gap-5 2xl:text-sm"
        >
          {navLinks()}
        </nav>

        <div className="flex items-center justify-end gap-1.5 sm:gap-2">
          <LanguageSwitcher />

          <ThemeToggle />

          <Button
            asChild
            size="sm"
            className="hidden sm:inline-flex bg-primary text-primary-foreground font-semibold hover:bg-primary/90 shadow-[0_0_12px_rgba(0,255,180,0.25)]"
          >
            {requestDemo}
          </Button>

          {/* Mobile menu toggle */}
          <Button
            variant="ghost"
            size="icon"
            className="xl:hidden text-foreground"
            onClick={() => setOpen(!open)}
            aria-label={open ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={open}
            aria-controls="mobile-navigation"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile Nav */}
      <div
        id="mobile-navigation"
        className={`grid xl:hidden transition-all duration-300 motion-reduce:transition-none border-t border-border/40 bg-background/95 backdrop-blur-xl ${
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
        inert={!open}
      >
        <div className="overflow-hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-4 px-4 py-6 text-sm text-muted-foreground">
            {navLinks(true)}
            <div className="pt-2">
              <Button
                asChild
                className="w-full bg-primary text-primary-foreground font-semibold"
                onClick={() => setOpen(false)}
              >
                {requestDemo}
              </Button>
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
}

function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <Button
      variant="ghost"
      size="icon"
      className="h-8 w-8 text-foreground"
      onClick={toggleTheme}
      aria-label="Toggle theme"
    >
      {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </Button>
  );
}

export function SiteFooter() {
  const { t } = useI18n();

  return (
    <footer className="border-t border-border/40 bg-card py-12">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 text-center sm:px-6 md:flex-row md:text-left">
        <div className="flex items-center gap-2">
          <AstelyticsLogo className="h-5 w-5" />
          <span className="font-display text-sm font-semibold text-foreground">Astelytics</span>
        </div>
        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()} Astelytics Inc. {t("footer.rights")}
        </p>
      </div>
    </footer>
  );
}
