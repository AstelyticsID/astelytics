import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Check, Copy, FileScan, ScanFace, ShieldAlert, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useI18n } from "@/lib/i18n";
import { ANDROID_DEMO_FEATURES, ANDROID_DEMO_LABEL } from "@/lib/android-demo";
import { MOBILE_APK_URL } from "@/lib/mobile-release";

const ICONS = [ScanFace, ShieldAlert, Users, FileScan];

export function AndroidDemoDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  async function copy() {
    try { await navigator.clipboard.writeText(MOBILE_APK_URL); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* clipboard unavailable */ }
  }
  return <Dialog open={open} onOpenChange={value => { onOpenChange(value); if (!value) setCopied(false); }}>
    <DialogContent className="max-h-[92vh] max-w-2xl overflow-y-auto border-primary/30 bg-background/95 p-0 shadow-[0_0_60px_-15px_hsl(var(--primary)/0.5)] backdrop-blur-xl">
      <div className="grid gap-6 p-6 sm:grid-cols-[auto_minmax(0,1fr)] sm:p-8">
        <div className="mx-auto h-fit w-fit self-start rounded-2xl bg-white p-5 shadow-lg">
          <QRCodeSVG value={MOBILE_APK_URL} size={200} level="M" bgColor="#ffffff" fgColor="#000000" marginSize={2} title={ANDROID_DEMO_LABEL} />
        </div>
        <div className="min-w-0">
          <p className="font-mono text-[10px] tracking-widest text-primary">ANDROID · ON-DEVICE</p>
          <DialogTitle className="mt-2 text-xl font-bold">{ANDROID_DEMO_LABEL}</DialogTitle>
          <DialogDescription className="mt-2 text-sm leading-relaxed text-muted-foreground">{t("android.subtitle")}</DialogDescription>
          <p className="mt-5 text-xs font-semibold uppercase tracking-wider">{t("android.testHeading")}</p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {ANDROID_DEMO_FEATURES.map((f, i) => { const I = ICONS[i] ?? ScanFace; return <li key={f.title} className="flex min-w-0 gap-2 rounded-lg border border-border bg-secondary/20 p-2.5">
              <I className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <span className="min-w-0"><span className="block text-xs font-semibold">{f.title}</span><span className="mt-0.5 block text-[11px] leading-snug text-muted-foreground">{t(f.text)}</span></span>
            </li>; })}
          </ul>
        </div>
      </div>
      <div className="flex flex-col-reverse gap-2 border-t border-border bg-secondary/10 px-6 py-4 sm:flex-row sm:justify-end sm:px-8">
        <Button variant="outline" onClick={copy} className="border-primary/40">{copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}{copied ? t("android.copied") : t("android.copy")}</Button>
        <Button asChild><a href={MOBILE_APK_URL} download rel="noopener noreferrer">{t("android.open")}</a></Button>
      </div>
    </DialogContent>
  </Dialog>;
}
