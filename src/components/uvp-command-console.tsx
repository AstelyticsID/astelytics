import { useEffect, useRef, useState } from "react";
import { ArrowRight, Camera, Search, Sparkles } from "lucide-react";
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
import {
  UVP_CAMERAS,
  UVP_PRESETS,
  UVP_SEARCH_DELAY_MS,
  UVP_TIMELINE_SECONDS,
  presetMatches,
  searchUvp,
  type UvpMatch,
} from "@/lib/uvp-demo";
import { DigitalTwinMap, TwinControlCards, TwinPipelines } from "@/components/uvp-digital-twin";
import { INITIAL_TWIN, applyTwinAction, type TwinAction } from "@/lib/uvp-twin";
import { INCIDENT_DURATION } from "@/lib/vms-demo";
import { useI18n } from "@/lib/i18n";

function ConsoleBody() {
  const { t } = useI18n();
  const [epoch] = useState(() => performance.now());
  const [time, setTime] = useState(0);
  const [query, setQuery] = useState("");
  const [submitted, setSubmitted] = useState("");
  const [preset, setPreset] = useState<string | null>(null);
  const [results, setResults] = useState<UvpMatch[]>([]);
  const [scanning, setScanning] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const timerRef = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timerRef.current), []);
  const [selectedCamera, setSelectedCamera] = useState<string | null>(null);
  const matrixRef = useRef<HTMLDivElement>(null);
  const [matrixHeight, setMatrixHeight] = useState<number | null>(null);
  useEffect(() => {
    const timer = window.setInterval(() => setTime((performance.now() - epoch) / 1000), 150);
    return () => window.clearInterval(timer);
  }, [epoch]);
  useEffect(() => {
    const matrix = matrixRef.current;
    if (!matrix) return;
    const measure = () => setMatrixHeight(matrix.offsetHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(matrix);
    return () => observer.disconnect();
  }, []);
  const [twin, setTwin] = useState(INITIAL_TWIN);
  function act(action: TwinAction) {
    setTwin((previous) => applyTwinAction(previous, action, time));
    if (action === "fall" || action === "lpr") {
      setSelectedCamera(action === "fall" ? "CAM-04" : "CAM-01");
      setResults([]);
      setActive(null);
      setSubmitted("");
    }
  }
  function run(text: string, presetId: string | null) {
    window.clearTimeout(timerRef.current);
    setSubmitted(text.trim());
    setPreset(presetId);
    setSelectedCamera(null);
    setScanning(true);
    setResults([]);
    setActive(null);
    timerRef.current = window.setTimeout(() => {
      const found = presetId ? presetMatches(presetId) : searchUvp(text);
      setResults(found);
      setActive(found[0]?.id ?? null);
      setSelectedCamera(found[0]?.camera ?? null);
      setScanning(false);
    }, UVP_SEARCH_DELAY_MS);
  }
  function choose(match: UvpMatch) {
    setActive(match.id);
    setSelectedCamera(match.camera);
  }
  function selectTwinCamera(id: string) {
    setSelectedCamera(id);
    setSubmitted("");
    setResults([]);
    setActive(null);
  }
  function highlighted(id: string) {
    return selectedCamera === id || results.some((result) => result.camera === id);
  }
  const primary = results.find((r) => r.id === active);
  return (
    <div className="min-w-0">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (query.trim()) run(query, null);
        }}
        className="flex items-center gap-2 rounded-md border border-primary/35 bg-secondary/40 p-2"
      >
        <Sparkles className="ml-1 h-5 w-5 shrink-0 text-primary" />
        <input
          aria-label={t("uvp.search.aria")}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t("uvp.search.placeholder")}
          className="min-w-0 flex-1 bg-transparent py-2 text-sm text-foreground outline-hidden placeholder:text-muted-foreground"
        />
        <Button type="submit" size="icon" aria-label={t("uvp.search.submit")}>
          <Search className="h-4 w-4" />
        </Button>
      </form>
      <div className="my-3 flex flex-wrap gap-2">
        {UVP_PRESETS.map((p) => (
          <Button
            key={p.id}
            variant="outline"
            size="sm"
            aria-pressed={preset === p.id}
            onClick={() => {
              setQuery(t(p.label));
              run(t(p.label), p.id);
            }}
            className={`h-auto max-w-full whitespace-normal py-2 text-left text-[11px] ${preset === p.id ? "border-primary text-primary" : "text-muted-foreground"}`}
          >
            {t(p.label)}
          </Button>
        ))}
      </div>
      {scanning && (
        <div
          role="status"
          className="relative mb-4 overflow-hidden rounded-md border border-primary/30 bg-secondary/30 px-3 py-3 font-mono text-[11px] text-primary"
        >
          <span className="absolute inset-0 bg-linear-to-r from-transparent via-primary/20 to-transparent animate-[uvp-shimmer_0.3s_linear_infinite]" />
          {t("uvp.search.scanning")}
        </div>
      )}
      {submitted && !scanning && (
        <div aria-live="polite" aria-label="Semantic search results" className="mb-4 border-y border-border py-3">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px]">
            <span className="text-primary">
              {results.length} SEMANTIC MATCH{results.length === 1 ? "" : "ES"}
            </span>
            {primary && (
              <span
                data-testid="uvp-telemetry"
                className="rounded-full border border-verification/50 bg-verification/10 px-2 py-0.5 text-verification"
              >
                {primary.confidence} confidence · Alert &lt; 1s
              </span>
            )}
            <span className="text-muted-foreground">ILLUSTRATIVE RECORDED RESULTS</span>
          </div>
          {results.length === 0 ? (
            <p className="text-xs text-muted-foreground">{t("uvp.search.empty")}</p>
          ) : (
            <>
              <div data-testid="uvp-timeline" className="relative my-4 h-6" dir="ltr">
                <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-secondary" />
                {results.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    aria-label={`${r.camera} 00:${String(r.at).padStart(2, "0")}`}
                    aria-pressed={active === r.id}
                    onClick={() => choose(r)}
                    style={{ left: `${(r.at / UVP_TIMELINE_SECONDS) * 100}%` }}
                    className={`absolute top-0 h-6 w-3 -translate-x-1/2 rounded-sm border transition-colors ${active === r.id ? "border-primary bg-primary shadow-glow" : "border-primary/60 bg-background hover:bg-primary/30"}`}
                  />
                ))}
                <span className="absolute -bottom-3 left-0 font-mono text-[8px] text-muted-foreground">00:00</span>
                <span className="absolute -bottom-3 right-0 font-mono text-[8px] text-muted-foreground">
                  00:{UVP_TIMELINE_SECONDS}
                </span>
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                {results.map((result) => (
                  <Button
                    key={result.id}
                    variant="ghost"
                    aria-pressed={active === result.id}
                    onClick={() => choose(result)}
                    className={`h-auto max-w-full flex-wrap justify-start whitespace-normal border px-3 py-2 text-left text-xs ${active === result.id ? "border-primary" : "border-border"}`}
                  >
                    <Camera className="h-3 w-3 text-primary" />
                    <span>
                      {result.camera} · {result.title}
                    </span>
                    <span className="font-mono text-[10px] text-verification">{result.confidence}</span>
                    <span className="font-mono text-[10px] text-muted-foreground">
                      00:{String(result.at).padStart(2, "0")}
                    </span>
                  </Button>
                ))}
              </div>
            </>
          )}
        </div>
      )}
      <div className="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(310px,1fr)]">
        <section className="min-w-0">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-sm font-semibold">
              <Camera className="h-4 w-4 text-primary" />
              Next-Gen VMS & AI Video Matrix
            </h3>
            <span className="font-mono text-[9px] text-muted-foreground">SHARED DEMO CLOCK · {time.toFixed(1)}s</span>
          </div>
          <div ref={matrixRef} data-testid="uvp-camera-matrix" className="grid grid-cols-2 gap-2 sm:gap-3">
            {UVP_CAMERAS.map((camera) => (
              <article
                key={camera.id}
                data-uvp-camera={camera.id}
                data-matched={highlighted(camera.id)}
                className={`min-w-0 overflow-hidden rounded-md border-2 transition-all duration-200 ${highlighted(camera.id) ? "border-verification ring-2 ring-verification/80 shadow-[0_0_24px_rgba(16,185,129,0.35)]" : "border-border"}`}
              >
                <div className="relative aspect-video overflow-hidden">
                  {primary?.camera === camera.id && (
                    <div data-testid="uvp-match-box" className="pointer-events-none absolute inset-0 z-10" dir="ltr">
                      {primary.box ? (
                        <div
                          className="absolute rounded-sm border-2 border-verification shadow-[0_0_12px_rgba(16,185,129,0.6)]"
                          style={{
                            left: `${primary.box[0]}%`,
                            top: `${primary.box[1]}%`,
                            width: `${primary.box[2]}%`,
                            height: `${primary.box[3]}%`,
                          }}
                        />
                      ) : (
                        <div className="absolute inset-1 rounded-sm border-2 border-verification/80" />
                      )}
                      <span className="absolute left-1 top-1 rounded-sm bg-verification px-1 font-mono text-[8px] font-bold text-background shadow-xs">
                        MATCH · 00:{String(primary.at).padStart(2, "0")}
                      </span>
                    </div>
                  )}
                  <DemoFeed
                    source={camera.source}
                    epoch={epoch}
                    camera={camera.id}
                    {...(camera.source === "incident"
                      ? {
                          onClock: (local: number) => {
                            const elapsed = (performance.now() - epoch) / 1000;
                            setTime(Math.floor(elapsed / INCIDENT_DURATION) * INCIDENT_DURATION + local);
                          },
                        }
                      : {})}
                  />
                </div>
                <Button
                  variant="ghost"
                  onClick={() => setSelectedCamera(selectedCamera === camera.id ? null : camera.id)}
                  aria-pressed={selectedCamera === camera.id}
                  className={`h-auto w-full flex-wrap justify-start gap-1 whitespace-normal px-2 py-2 text-left font-mono text-[9px] transition-colors ${highlighted(camera.id) ? "bg-verification/15 text-foreground font-semibold" : ""}`}
                >
                  <span className={highlighted(camera.id) ? "text-verification font-bold" : "text-primary"}>
                    {camera.id}
                  </span>
                  <span>· {camera.name}</span>
                  {highlighted(camera.id) && (
                    <span className="ml-auto rounded-xs bg-verification/25 px-1 py-0.5 text-[8px] font-bold text-verification">
                      ACTIVE TARGET
                    </span>
                  )}
                </Button>
              </article>
            ))}
          </div>

          <p className="mt-3 text-[10px] leading-relaxed text-muted-foreground">
            Recorded demonstration footage · Annotated overlays, preset semantic results and simulated subsystem states.
            No connected cameras or physical automation.
          </p>
        </section>
        <aside className="min-w-0 border-t border-border pt-4 xl:border-l xl:border-t-0 xl:pl-5 xl:pt-0">
          <DigitalTwinMap matrixHeight={matrixHeight} selectedCamera={selectedCamera} onCamera={selectTwinCamera} />
        </aside>
      </div>
      <TwinControlCards state={twin} time={time} act={act} />
      <TwinPipelines state={twin} time={time} act={act} />
    </div>
  );
}

export function UvpCommandConsole() {
  const [open, setOpen] = useState(false);
  const { t } = useI18n();
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          className="mt-5 h-auto whitespace-normal border-primary/60 py-3 text-primary hover:bg-primary/10 hover:shadow-glow"
        >
          {t("cta.uvp")}
          <ArrowRight className="h-4 w-4 rtl:rotate-180" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[94dvh] w-[calc(100%-24px)] max-w-[1600px] overflow-y-auto p-4 sm:p-6">
        <DialogHeader className="pr-6">
          <DialogTitle>Astelytics UVP — Unified Command Console</DialogTitle>
          <DialogDescription>
            VMS · AI VIDEO ANALYTICS · VISUAL LLM · EMBEDDED GIS · PSIM / SCADA — DEMONSTRATION
          </DialogDescription>
        </DialogHeader>
        {open && <ConsoleBody />}
      </DialogContent>
    </Dialog>
  );
}
