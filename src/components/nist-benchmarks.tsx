import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { NIST_IDENTIFICATION, NIST_VERIFICATION, NIST_KPIS } from "@/lib/nist-benchmarks";
import { useI18n } from "@/lib/i18n";

function BenchmarkContent() {
  const [tab, setTab] = useState<"identification" | "verification">("identification");
  const { t } = useI18n();
  return (
    <div className="min-w-0">
      <div className="my-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {NIST_KPIS.map((kpi) => (
          <article key={kpi.label} className="min-w-0 rounded-md border border-border bg-secondary/20 p-4">
            <p className="font-mono text-2xl font-semibold text-primary">{kpi.value}</p>
            <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">{kpi.label}</p>
          </article>
        ))}
      </div>
      <div role="tablist" aria-label="NIST evaluation tracks" className="flex gap-2 border-b border-border pb-3">
        {(
          [
            { key: "identification", title: "nist.identification" },
            { key: "verification", title: "nist.verification" },
          ] as const
        ).map((item) => (
          <Button
            key={item.key}
            variant="outline"
            role="tab"
            aria-selected={tab === item.key}
            onClick={() => setTab(item.key)}
            className={`h-auto whitespace-normal py-2 text-xs ${tab === item.key ? "border-primary text-primary" : "text-muted-foreground"}`}
          >
            {t(item.title)}
          </Button>
        ))}
      </div>
      <div
        className="overflow-x-auto"
        role="tabpanel"
        aria-label={tab === "identification" ? t("nist.identification") : t("nist.verification")}
      >
        <table className="w-full min-w-[500px] text-left text-xs">
          <caption className="py-3 text-left font-mono text-[10px] text-muted-foreground">
            {tab === "identification" ? t("nist.identificationCaption") : t("nist.verificationCaption")}
          </caption>
          <thead className="border-b border-border text-muted-foreground">
            <tr>
              <th className="px-2 py-3 font-medium">{t("nist.rank")}</th>
              <th className="px-2 py-3 font-medium">{t("nist.track")}</th>
              <th className="px-2 py-3 font-medium">{tab === "identification" ? t("nist.gallery") : "FNMR"}</th>
              <th className="px-2 py-3 font-medium">{tab === "identification" ? "FNIR" : "FMR"}</th>
            </tr>
          </thead>
          <tbody>
            {tab === "identification"
              ? NIST_IDENTIFICATION.map((row) => (
                  <tr key={row.track} className="border-b border-border">
                    <td className="px-2 py-3 font-mono text-primary">#{row.rank}</td>
                    <td className="px-2 py-3">{row.track}</td>
                    <td className="px-2 py-3 font-mono text-muted-foreground">{row.gallery}</td>
                    <td className="px-2 py-3 font-mono text-verification">{row.fnir.toFixed(2)}%</td>
                  </tr>
                ))
              : NIST_VERIFICATION.map((row) => (
                  <tr key={row.track} className="border-b border-border">
                    <td className="px-2 py-3 font-mono text-primary">#{row.rank}</td>
                    <td className="px-2 py-3">{row.track}</td>
                    <td className="px-2 py-3 font-mono text-verification">{row.fnmr.toFixed(2)}%</td>
                    <td className="px-2 py-3 font-mono text-muted-foreground">
                      {row.fmr.toFixed(row.fmr === 0.000001 ? 6 : 5)}
                      {row.fmr === 0.000001 && <span className="block text-[9px]">{t("nist.oneInMillion")}</span>}
                    </td>
                  </tr>
                ))}
          </tbody>
        </table>
      </div>
      <dl className="mt-4 grid gap-2 text-[10px] text-muted-foreground sm:grid-cols-2">
        <div className="border-l-2 border-primary/40 pl-2">
          <dt className="inline font-mono text-primary">FNIR</dt>
          <dd className="inline"> = False Negative Identification Rate (lower is better)</dd>
        </div>
        <div className="border-l-2 border-primary/40 pl-2">
          <dt className="inline font-mono text-primary">FNMR</dt>
          <dd className="inline"> = False Non-Match Rate (lower is better)</dd>
        </div>
      </dl>
      <p className="mt-4 text-[11px] leading-relaxed text-muted-foreground">{t("nist.note")}</p>
    </div>
  );
}

export function NistBenchmarkPanel() {
  const { t } = useI18n();
  return (
    <section aria-label={t("nist.title")} className="border-t border-border py-8">
      <p className="font-mono text-[9px] text-primary">{t("nist.kicker")}</p>
      <h2 className="mt-3 text-xl font-bold sm:text-2xl">{t("nist.title")}</h2>
      <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground">{t("nist.subtitle")}</p>
      <BenchmarkContent />
    </section>
  );
}

export function NistBenchmarkModal({ compact = false }: { compact?: boolean }) {
  const { t } = useI18n();
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          className={
            compact
              ? "h-auto min-h-9 max-w-full justify-center whitespace-normal border border-primary/40 px-2 py-2 text-center text-xs text-primary"
              : "mt-3 h-auto max-w-full justify-start whitespace-normal px-0 py-2 text-left text-xs text-primary"
          }
        >
          {t("cta.nist")}
          <ArrowRight className="h-3 w-3 shrink-0 rtl:rotate-180" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[92dvh] w-[calc(100%-24px)] max-w-4xl overflow-y-auto p-4 sm:p-6">
        <DialogHeader className="pr-6">
          <p className="font-mono text-[9px] text-primary">{t("nist.kicker")}</p>
          <DialogTitle>{t("nist.title")}</DialogTitle>
          <DialogDescription>{t("nist.modalSubtitle")}</DialogDescription>
        </DialogHeader>
        <BenchmarkContent />
      </DialogContent>
    </Dialog>
  );
}
