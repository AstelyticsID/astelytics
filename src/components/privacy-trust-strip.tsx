import { Link } from "@tanstack/react-router";
import { ShieldCheck, HardDrive, Server } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export function PrivacyTrustStrip({ showLocalStorageNotice = true }: { showLocalStorageNotice?: boolean }) {
  const { t } = useI18n();
  return <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 border-y border-border py-3 text-xs text-muted-foreground">
    <span className="flex items-center gap-2"><ShieldCheck className="h-3.5 w-3.5 text-primary" />{t("trust.gdpr")}</span>
    {showLocalStorageNotice && <span className="flex items-center gap-2"><HardDrive className="h-3.5 w-3.5 text-primary" />{t("trust.noStorage")}</span>}
    <span className="flex items-center gap-2"><Server className="h-3.5 w-3.5 text-primary" />{t("trust.onPremise")}</span>
    <Link to="/privacy" className="text-primary underline underline-offset-4">{t("trust.privacy")}</Link>
  </div>;
}
