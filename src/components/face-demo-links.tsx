import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { AndroidDemoDialog } from "@/components/android-demo-dialog";
import { ANDROID_DEMO_LABEL, EKYC_BADGES } from "@/lib/android-demo";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";

export function FaceDemoLinks({ compact = false }: { compact?: boolean }) {
  const { t } = useI18n();
  const [androidOpen, setAndroidOpen] = useState(false);
  const links = <>
    <Button asChild variant="outline" className={`h-auto whitespace-normal border-primary/40 text-primary ${compact ? "min-h-9 justify-center px-2 py-2 text-center text-xs" : "py-3"}`}>
      <Link to="/face-live-demo">{t("footer.web")}<ArrowRight className="h-4 w-4 rtl:rotate-180" /></Link>
    </Button>
    <Button variant="outline" onClick={() => setAndroidOpen(true)} className={`h-auto whitespace-normal border-primary/40 text-primary ${compact ? "min-h-9 justify-center px-2 py-2 text-center text-xs" : "py-3"}`}>
      {ANDROID_DEMO_LABEL}<ArrowRight className="h-4 w-4 rtl:rotate-180" />
    </Button>
    <AndroidDemoDialog open={androidOpen} onOpenChange={setAndroidOpen} />
  </>;

  if (compact) return links;
  return <div className="mt-5"><p className="mb-3 font-mono text-[10px] text-primary">{t("nav.faceDemo").toUpperCase()}</p><div className="flex flex-wrap gap-2">{links}</div></div>;
}

export function EkycBadges() {
  return <div dir="ltr" className="mt-4 flex flex-wrap gap-2">{EKYC_BADGES.map(b => <span key={b} className="rounded-full border border-emerald-400/40 bg-background/40 px-2.5 py-1 font-mono text-[10px] tracking-wide text-emerald-300 shadow-[inset_0_0_0_1px_hsl(var(--primary)/0.15)] backdrop-blur-md">{b}</span>)}</div>;
}
