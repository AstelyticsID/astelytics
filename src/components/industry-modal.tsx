import { ChevronLeft, ChevronRight, CheckCircle2, X } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { IndustryVisual } from "@/components/industry-visual";
import { INDUSTRIES, requestIndustryDemo, stepIndustry } from "@/lib/industries";
import { useI18n } from "@/lib/i18n";

export function IndustryModal({ index, onIndexChange }: { index: number | null; onIndexChange: (i: number | null) => void }) {
  const { t } = useI18n();
  const item = index === null ? undefined : INDUSTRIES[index];
  return (
    <Dialog open={Boolean(item)} onOpenChange={o => { if (!o) onIndexChange(null); }}>
      {item && index !== null && (
        <DialogContent className="dark max-h-[92vh] max-w-3xl gap-0 overflow-y-auto border-primary/40 bg-background p-0 text-foreground shadow-glow [&>button:last-child]:hidden">
          <div className="sticky top-0 z-10 flex items-center gap-2 border-b border-border bg-background/95 px-5 py-3 backdrop-blur">
            <span className="font-mono text-[10px] text-primary">{String(index + 1).padStart(2, "0")} / {INDUSTRIES.length}</span>
            <DialogTitle className="min-w-0 flex-1 truncate text-base font-semibold">{t(item.name)}</DialogTitle>
            <Button size="icon" variant="ghost" aria-label={t("industry.modal.prev")} onClick={() => onIndexChange(stepIndustry(index, -1))}><ChevronLeft className="h-4 w-4 rtl:rotate-180" /></Button>
            <Button size="icon" variant="ghost" aria-label={t("industry.modal.next")} onClick={() => onIndexChange(stepIndustry(index, 1))}><ChevronRight className="h-4 w-4 rtl:rotate-180" /></Button>
            <Button size="icon" variant="ghost" aria-label={t("industry.modal.close")} onClick={() => onIndexChange(null)}><X className="h-4 w-4" /></Button>
          </div>
          <div key={item.key} className="animate-in fade-in duration-300">
            <div dir="ltr" className="relative h-[200px] overflow-hidden border-b border-border bg-card">
              <IndustryVisual industry={item.key} />
              <span className="absolute bottom-2 end-3 font-mono text-[9px] uppercase tracking-widest text-muted-foreground">{t("industry.modal.illustrative")}</span>
            </div>
            <div className="grid gap-6 p-5 sm:p-6">
              <section><h4 className="font-mono text-[10px] uppercase tracking-widest text-primary">{t("industry.modal.overview")}</h4>
                <DialogDescription className="mt-2 text-sm leading-relaxed text-muted-foreground">{t(item.overview)}</DialogDescription></section>
              <section><h4 className="font-mono text-[10px] uppercase tracking-widest text-primary">{t("industry.modal.capabilities")}</h4>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {item.useCases.map((u, i) => <li key={u} className="flex items-start gap-2 rounded-md border border-border p-2.5 text-sm animate-in fade-in slide-in-from-bottom-1 fill-mode-both" style={{ animationDelay: `${i * 60}ms` }}><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />{t(u)}</li>)}
                </ul></section>
              <section><h4 className="font-mono text-[10px] uppercase tracking-widest text-primary">{t("industry.modal.deployment")}</h4>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t(item.deployment)}</p></section>
              <Button className="justify-self-start" onClick={() => { onIndexChange(null); requestIndustryDemo(t("industry.modal.demoMessage", { industry: t(item.name) })); }}>{t("nav.requestDemo")}</Button>
            </div>
          </div>
        </DialogContent>
      )}
    </Dialog>
  );
}
