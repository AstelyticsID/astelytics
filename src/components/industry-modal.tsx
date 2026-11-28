import { ChevronLeft, ChevronRight, CheckCircle2, X } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { INDUSTRY_BANNERS } from "@/lib/industry-banners";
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
            <div className="relative h-[250px] overflow-hidden border-b border-border bg-background">
              <img src={INDUSTRY_BANNERS[item.key].image} alt="" aria-hidden="true" className="h-full w-full object-cover animate-in fade-in zoom-in-105 duration-700" />
              <div className="ind-banner-fade pointer-events-none absolute inset-0" />
              <span className="absolute start-4 end-4 top-4 inline-flex w-fit max-w-[calc(100%-2rem)] items-center gap-2 rounded-full border border-primary/30 bg-background/50 px-3 py-1 font-mono text-[10px] text-primary backdrop-blur-md">
                <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-70" /><span className="relative inline-flex h-2 w-2 rounded-full bg-primary" /></span>
                {t(INDUSTRY_BANNERS[item.key].status)}
              </span>
              <div className="absolute bottom-4 start-4 end-4 ms-auto flex w-fit max-w-[calc(100%-2rem)] flex-wrap items-center gap-3 rounded-md border border-primary/25 bg-background/50 px-3 py-1.5 font-mono text-[10px] text-foreground/90 backdrop-blur-md">
                <span>{t(INDUSTRY_BANNERS[item.key].metrics[0])}</span><span className="h-3 w-px bg-primary/40" /><span>{t(INDUSTRY_BANNERS[item.key].metrics[1])}</span>
              </div>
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
