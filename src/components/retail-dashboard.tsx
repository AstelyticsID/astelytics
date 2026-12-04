import { useEffect, useState } from "react";
import { Activity, ArrowRight, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { DemoFeed } from "@/components/demo-feed";
import { MALL_ANALYTICS } from "@/lib/vms-demo";
import { RETAIL_CAMERAS } from "@/lib/retail-cameras";
import { DEMOGRAPHICS, retailDashboard, retailTelemetry, retailZones, type Period } from "@/lib/retail-live";
import { useI18n } from "@/lib/i18n";

function Capture({ source, title }: { source: string; title: string }) {
  const [view, setView] = useState<"boxes" | "thermal">("boxes");
  return (
    <article className="min-w-0 overflow-hidden rounded-md border border-border">
      <DemoFeed source={source} view={view} />
      <div className="p-3">
        <h4 className="mb-2 text-sm font-semibold">{title}</h4>
        <div className="flex flex-wrap gap-1">
          {(["boxes", "thermal"] as const).map((value) => (
            <Button
              key={value}
              variant={view === value ? "default" : "outline"}
              size="sm"
              aria-pressed={view === value}
              className="h-auto whitespace-normal py-1 text-[10px]"
              onClick={() => setView(value)}
            >
              {value === "boxes" ? "Bounding Boxes View" : "Thermal Heatmap View"}
            </Button>
          ))}
        </div>
      </div>
    </article>
  );
}
function DashboardBody() {
  const [period, setPeriod] = useState<Period>("Today");
  const [time, setTime] = useState(0);
  useEffect(() => {
    const start = performance.now();
    const timer = setInterval(() => setTime((performance.now() - start) / 1000), 500);
    return () => clearInterval(timer);
  }, []);
  const data = retailDashboard(period, time),
    live = retailTelemetry(time),
    zones = retailZones(time, period);
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <span className="flex items-center gap-2 font-mono text-[10px] text-verification">
          <Activity className="h-4 w-4" />
          SIMULATED STORE PULSE · {Math.floor(time)}s
        </span>
        <span className="text-[10px] text-muted-foreground">
          {period === "Today" ? "TODAY · UPDATING" : "HISTORICAL SNAPSHOT"}
        </span>
      </div>
      <div role="tablist" aria-label="Dashboard period" className="flex flex-wrap gap-2">
        {(["Today", "Last 7 Days", "Peak Hours"] as const).map((value) => (
          <Button
            key={value}
            role="tab"
            aria-selected={period === value}
            variant={period === value ? "default" : "outline"}
            onClick={() => setPeriod(value)}
          >
            {value}
          </Button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-4 border-y border-border py-5 lg:grid-cols-5">
        {[
          [
            period === "Today" ? "Visitors Today" : "Visitors",
            data.visitors.toLocaleString("en-US") + (period === "Today" ? " (+12.4%)" : ""),
          ],
          ["Currently in Store", String(data.current)],
          ["Conversion Rate", data.conversion],
          ["Avg Dwell Time", data.dwell],
          ["Avg Queue Wait", data.wait],
        ].map(([label, value]) => (
          <div key={label}>
            <p className="text-[10px] uppercase text-muted-foreground">{label}</p>
            <p
              className="mt-2 min-h-7 break-words font-mono text-lg font-semibold tabular-nums text-primary"
              data-kpi={label}
            >
              <span key={value} className="dashboard-number">
                {value}
              </span>
            </p>
          </div>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">
        Mall Atrium · Total Footfall: {MALL_ANALYTICS.visitors.toLocaleString("en-US")} today · Peak: 17:00–19:00
        (740/hr)
      </p>
      <section className="min-w-0">
        <div className="flex flex-wrap justify-between gap-2">
          <h3 className="font-semibold">Hourly Traffic & Conversion</h3>
          <span className="text-xs text-muted-foreground">
            <span className="text-primary">■ Footfall</span> ·{" "}
            <span className="text-verification">■ Checkout transactions</span>
          </span>
        </div>
        <div
          key={period}
          className="relative mt-4 flex h-44 items-end gap-2 border-b border-border"
          role="img"
          aria-label={`Hourly footfall and checkout transactions for ${period}`}
        >
          {period === "Today" && (
            <span className="dashboard-scan pointer-events-none absolute inset-y-0 z-10 w-px bg-verification/30" />
          )}
          {data.hours.map((hour) => (
            <div key={hour.hour} className="flex h-full min-w-0 flex-1 flex-col justify-end">
              <div
                className="flex h-36 items-end gap-1"
                title={`${hour.hour}: ${hour.visitors} visitors, ${hour.transactions} checkouts`}
              >
                <span
                  className="dashboard-bar w-1/2 bg-primary/75"
                  style={{ height: `${(hour.visitors / Math.max(...data.hours.map((h) => h.visitors))) * 100}%` }}
                />
                <span
                  className="dashboard-bar w-1/2 bg-verification"
                  style={{ height: `${(hour.transactions / Math.max(...data.hours.map((h) => h.visitors))) * 100}%` }}
                />
              </div>
              <span className="mt-2 truncate text-[9px] text-muted-foreground">{hour.hour}</span>
            </div>
          ))}
        </div>
      </section>
      <div className="grid min-w-0 gap-8 md:grid-cols-2">
        <section className="min-w-0">
          <h3 className="mb-4 font-semibold">Audience Demographics</h3>
          {[...data.demographics.gender, ...data.demographics.age].map((item, i) => (
            <div key={item.label} className="mb-3">
              <div className="mb-1 flex justify-between text-xs">
                <span>{item.label}</span>
                <span className="text-muted-foreground">{item.value}%</span>
              </div>
              <div className="h-1.5 bg-secondary">
                <div
                  className={i < 2 ? "h-full bg-audience-female" : "h-full bg-primary"}
                  style={{ width: `${item.value}%` }}
                />
              </div>
            </div>
          ))}
        </section>
        <section className="min-w-0">
          <h3 className="mb-3 font-semibold">Zone Engagement & Queue Status</h3>
          {zones.map((zone) => (
            <div key={zone.name} className="border-b border-border py-2.5">
              <div className="flex flex-wrap justify-between gap-2 text-xs">
                <span>{zone.name}</span>
                <span className={zone.alert ? "text-warning" : "text-verification"}>
                  {zone.people} people · {zone.status}
                </span>
              </div>
              <div className="mt-2 flex gap-1" aria-hidden="true">
                {Array.from({ length: 18 }, (_, i) => (
                  <span
                    key={i}
                    className={`h-1.5 min-w-0 flex-1 rounded-xs transition-colors ${i < zone.people ? (zone.alert ? "bg-warning" : "bg-verification/70") : "bg-secondary"}`}
                  />
                ))}
              </div>
            </div>
          ))}
        </section>
      </div>
      <section>
        <h3 className="mb-4 font-semibold">Zone Heatmap Summary</h3>
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            ["Central Walkways / Entrances", "High density"],
            ["Aisles / Upper Walkways", "Medium traffic"],
            ["Atrium Corners", "Low traffic"],
          ].map(([name, value], i) => (
            <div key={name} className="border-l-2 border-primary pl-3">
              <p className="text-xs">{name}</p>
              <p
                className={
                  i === 0 ? "text-destructive text-xs" : i === 1 ? "text-warning text-xs" : "text-primary text-xs"
                }
              >
                {value}
              </p>
            </div>
          ))}
        </div>
      </section>
      <section>
        <h3 className="mb-4 font-semibold">Live Camera Captures & AI Event Detections</h3>
        <div className="grid min-w-0 gap-4 md:grid-cols-2">
          {RETAIL_CAMERAS.map((camera) => (
            <Capture key={camera.key} source={camera.key} title={camera.title} />
          ))}
        </div>
        <p className="mt-3 text-[10px] text-muted-foreground">
          Recorded demonstrations · Annotated boxes, heatmaps and sample analytics.
        </p>
      </section>
    </>
  );
}
export function RetailDashboard() {
  const [open, setOpen] = useState(false);
  const { t } = useI18n();
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          className="mt-5 h-auto whitespace-normal border-primary/40 py-3 text-primary hover:shadow-glow"
        >
          <BarChart3 />
          {t("cta.retail")}
          <ArrowRight className="rtl:rotate-180" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] w-[calc(100%-24px)] max-w-6xl overflow-y-auto">
        <DialogHeader className="pr-6">
          <DialogTitle>Retail & Safety Intelligence Dashboard</DialogTitle>
          <DialogDescription>SIMULATED ANALYTICS · DEMO DATA</DialogDescription>
        </DialogHeader>
        {open && <DashboardBody />}
      </DialogContent>
    </Dialog>
  );
}
