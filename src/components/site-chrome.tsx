import { useState, type MouseEvent } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { Check, ChevronDown, Globe, Mail, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import icon from "@/assets/astelytics-icon.svg.asset.json";
import { CONTACT_EMAIL } from "@/lib/contact";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { useI18n } from "@/lib/i18n";
import { AndroidDemoDialog } from "@/components/android-demo-dialog";
import { ANDROID_DEMO_LABEL } from "@/lib/android-demo";
import { LANGUAGES } from "@/lib/i18n/languages";
import type { MessageKey } from "@/lib/i18n/locales/en";

const sections: Array<{ hash: string; key: MessageKey }> = [
  { hash: "solutions", key: "nav.solutions" },
  { hash: "technology", key: "nav.technology" },
  { hash: "industries", key: "nav.industries" },
  { hash: "contact", key: "nav.contact" },
];

export function LanguageSwitcher({ mobile = false }: { mobile?: boolean }) {
  const { language, setLanguage, t } = useI18n();
  return <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <Button variant="outline" aria-label={t("language.select")} className={`${mobile ? "w-full" : "shrink-0"} h-9 gap-1.5 border-border bg-background/60 px-2.5 font-mono text-xs font-normal hover:border-primary/50 hover:bg-primary/5`}>
        <Globe className="h-3.5 w-3.5 text-primary" />{language.toUpperCase()}<ChevronDown className="h-3 w-3 text-muted-foreground" />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end" className="grid w-[360px] max-w-[calc(100vw-24px)] grid-cols-2 gap-1 border-primary/25 bg-popover/95 p-2 backdrop-blur-xl">
      {LANGUAGES.map(item => <DropdownMenuItem key={item.code} onSelect={() => setLanguage(item.code)} className="flex min-w-0 cursor-pointer items-center justify-between gap-2 px-2.5 py-2.5">
        <span className="min-w-0"><span className="block whitespace-nowrap text-xs">{item.name}</span><span className="mt-0.5 block font-mono text-[9px] uppercase text-muted-foreground">{item.code}</span></span>
        {language === item.code && <Check className="h-3.5 w-3.5 shrink-0 text-primary" />}
      </DropdownMenuItem>)}
    </DropdownMenuContent>
  </DropdownMenu>;
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [demosOpen, setDemosOpen] = useState(false);
  const [androidOpen, setAndroidOpen] = useState(false);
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
    return sections.flatMap(section => [
      ...(section.hash === "contact" ? [mobile
        ? <div key="face-demos"><Button variant="ghost" aria-expanded={demosOpen} aria-controls="mobile-face-demos" className="h-auto justify-start whitespace-nowrap p-0 text-sm font-normal text-muted-foreground hover:bg-transparent hover:text-primary" onClick={() => setDemosOpen(!demosOpen)}>{t("nav.faceDemo")} ▾</Button><div id="mobile-face-demos" className={`grid transition-all duration-200 motion-reduce:transition-none ${demosOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`} inert={!demosOpen}><div className="overflow-hidden"><div className="mt-4 flex flex-col gap-4 border-l border-primary/30 pl-4"><Link to="/face-live-demo" onClick={() => setOpen(false)}>{t("demo.web")}<span className="mt-1 block text-[10px]">{t("demo.webDescription")}</span></Link><button type="button" className="text-start" onClick={() => { setOpen(false); setAndroidOpen(true); }}>{ANDROID_DEMO_LABEL}<span className="mt-1 block text-[10px]">{t("demo.mobileDescription")}</span></button></div></div></div></div>
        : <DropdownMenu key="face-demos"><DropdownMenuTrigger asChild><Button variant="ghost" className="h-auto justify-start whitespace-nowrap p-0 text-sm font-normal text-muted-foreground hover:bg-transparent hover:text-primary">{t("nav.faceDemo")} ▾</Button></DropdownMenuTrigger><DropdownMenuContent align="start" className="max-w-[calc(100vw-24px)] border-primary/25 bg-popover/95 backdrop-blur-xl"><DropdownMenuItem asChild><Link to="/face-live-demo" onClick={() => setOpen(false)} className="flex flex-col items-start gap-1 py-3"><span>{t("demo.web")}</span><span className="text-[10px] text-muted-foreground">{t("demo.webDescription")}</span></Link></DropdownMenuItem><DropdownMenuItem onSelect={() => { setOpen(false); setAndroidOpen(true); }} className="flex cursor-pointer flex-col items-start gap-1 py-3"><span>{ANDROID_DEMO_LABEL}</span><span className="text-[10px] text-muted-foreground">{t("demo.mobileDescription")}</span></DropdownMenuItem></DropdownMenuContent></DropdownMenu>] : []),
      <Link key={section.hash} to="/" hash={section.hash} activeOptions={{ exact: true, includeHash: true }} activeProps={{ className: "text-primary" }} onClick={event => handleSectionClick(event, section.hash)} className="whitespace-nowrap transition-colors hover:text-primary">{t(section.key)}</Link>,
    ]);
  }

  const requestDemo = <Link to="/" hash="contact" onClick={event => handleSectionClick(event, "contact")}>{t("nav.requestDemo")}</Link>;

  return <header className="sticky top-0 z-40 glass border-x-0 border-t-0">
    <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-3 py-4 xl:flex xl:justify-between lg:gap-3 lg:px-6">
      <Link to="/" className="flex shrink-0 items-center gap-2" onClick={() => setOpen(false)}><img src={icon.url} alt="" className="h-7 w-7 shrink-0 md:h-6 md:w-6 lg:h-8 lg:w-8" /><span className="text-lg font-extrabold md:text-xs lg:text-lg">Astelytics</span></Link>
      <nav aria-label="Main navigation" className="hidden min-w-0 items-center gap-1.5 whitespace-nowrap text-sm text-muted-foreground xl:flex xl:gap-3">{navLinks()}</nav>
      <div className="flex shrink-0 items-center gap-2"><div className="hidden xl:block"><LanguageSwitcher /></div><ThemeToggle /><Button asChild className="hidden shrink-0 whitespace-nowrap px-4 text-sm font-semibold shadow-glow sm:inline-flex">{requestDemo}</Button><Button variant="ghost" size="icon" className="xl:hidden" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="mobile-navigation" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</Button></div>
    </div>
    {open && <nav id="mobile-navigation" aria-label="Mobile navigation" className="flex flex-col gap-5 border-t border-border px-6 py-6 text-sm text-muted-foreground xl:hidden"><LanguageSwitcher mobile />{navLinks(true)}<Button asChild className="h-auto w-full py-3 font-semibold shadow-glow">{requestDemo}</Button></nav>}
  <AndroidDemoDialog open={androidOpen} onOpenChange={setAndroidOpen} /></header>;
}

export function SiteFooter() {
  const { t } = useI18n();
  const [androidOpen, setAndroidOpen] = useState(false);
  return <footer className="border-t border-border"><div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-6 py-8 text-xs text-muted-foreground xl:flex-row"><div className="flex items-center gap-2"><img src={icon.url} alt="" className="h-5 w-5 shrink-0" /><span>{t("footer.copyright", { year: new Date().getFullYear() })}</span></div><nav aria-label="Footer navigation" className="flex shrink-0 flex-wrap justify-center gap-x-6 gap-y-3"><Link to="/face-live-demo" className="transition-opacity hover:opacity-80">{t("footer.web")}</Link><button type="button" onClick={() => setAndroidOpen(true)} className="transition-opacity hover:opacity-80">{ANDROID_DEMO_LABEL}</button><Link to="/privacy" className="transition-opacity hover:opacity-80">{t("footer.privacy")}</Link><Link to="/cra-compliance" className="transition-opacity hover:opacity-80">{t("footer.cra")}</Link><a href={`mailto:${CONTACT_EMAIL}`} className="flex items-center gap-2 transition-opacity hover:opacity-80"><Mail className="h-4 w-4" />{CONTACT_EMAIL}</a></nav></div><AndroidDemoDialog open={androidOpen} onOpenChange={setAndroidOpen} /></footer>;
}
