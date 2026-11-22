import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";

export function FaceDemoLinks({ compact = false }: { compact?: boolean }) {
  const { t } = useI18n();
  const links = <>
    <Button asChild variant="outline" className={`h-auto whitespace-normal border-primary/40 text-primary ${compact ? "min-h-9 justify-center px-2 py-2 text-center text-xs" : "py-3"}`}>
      <Link to="/face-live-demo">{t("footer.web")}<ArrowRight className="h-4 w-4 rtl:rotate-180" /></Link>
    </Button>
    <Button asChild variant="outline" className={`h-auto whitespace-normal border-primary/40 text-primary ${compact ? "min-h-9 justify-center px-2 py-2 text-center text-xs" : "py-3"}`}>
      <Link to="/mobile-sdk-demo">{t("footer.mobile")}<ArrowRight className="h-4 w-4 rtl:rotate-180" /></Link>
    </Button>
  </>;

  if (compact) return links;
  return <div className="mt-5"><p className="mb-3 font-mono text-[10px] text-primary">{t("nav.faceDemo").toUpperCase()}</p><div className="flex flex-wrap gap-2">{links}</div></div>;
}
