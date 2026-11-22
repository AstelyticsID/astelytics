import { useEffect, useRef, useState } from "react";
import { ArrowRight, Camera, Search, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DemoFeed } from "@/components/demo-feed";
import { UVP_CAMERAS, UVP_PROMPTS, searchUvp } from "@/lib/uvp-demo";
import { DigitalTwinMap, TwinControlCards, TwinPipelines } from "@/components/uvp-digital-twin";
import { INITIAL_TWIN, applyTwinAction, type TwinAction } from "@/lib/uvp-twin";
import { INCIDENT_DURATION } from "@/lib/vms-demo";
import { useI18n } from "@/lib/i18n";

function ConsoleBody() {
  const [epoch] = useState(() => performance.now());
  const [time, setTime] = useState(0);
  const [query, setQuery] = useState("");
  const [submitted, setSubmitted] = useState("");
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
  const results = searchUvp(submitted);
  const [twin, setTwin] = useState(INITIAL_TWIN);
  function act(action: TwinAction) { setTwin(previous => applyTwinAction(previous, action, time)); }
  function search(value: string) { setQuery(value); setSubmitted(value.trim()); setSelectedCamera(null); }
  function selectTwinCamera(id: string) { setSelectedCamera(id); setSubmitted(""); }
  function highlighted(id: string) { return selectedCamera === id || results.some(result => result.camera === id); }
  return <div className="min-w-0">
    <form onSubmit={event => { event.preventDefault(); search(query); }} className="flex items-center gap-2 rounded-md border border-primary/35 bg-secondary/40 p-2">
      <Sparkles className="ml-1 h-5 w-5 shrink-0 text-primary" />
      <input aria-label="Visual LLM search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search people, vehicles or safety events…" className="min-w-0 flex-1 bg-transparent py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground" />
      <Button type="submit" size="icon" aria-label="Search camera footage"><Search className="h-4 w-4" /></Button>
    </form>
    <div className="my-3 flex flex-wrap gap-2">{UVP_PROMPTS.map(prompt => <Button key={prompt} variant="outline" size="sm" aria-pressed={submitted === prompt} onClick={() => search(prompt)} className={`h-auto max-w-full whitespace-normal py-2 text-left text-[11px] ${submitted === prompt ? "border-primary text-primary" : "text-muted-foreground"}`}>{prompt}</Button>)}</div>
    {submitted && <div aria-live="polite" aria-label="Semantic search results" className="mb-4 border-y border-border py-3">
      <div className="mb-2 flex flex-wrap justify-between gap-2 font-mono text-[10px]"><span className="text-primary">{results.length} SEMANTIC MATCH{results.length === 1 ? "" : "ES"}</span><span className="text-muted-foreground">ILLUSTRATIVE RECORDED RESULTS</span></div>
      {results.length === 0 ? <p className="text-xs text-muted-foreground">No matching annotated events.</p> : <div className="flex flex-wrap gap-2">{results.map(result => <Button key={`${result.camera}-${result.at}`} variant="ghost" onClick={() => setSelectedCamera(result.camera)} className="h-auto max-w-full flex-wrap justify-start whitespace-normal border border-border px-3 py-2 text-left text-xs"><Camera className="h-3 w-3 text-primary" /><span>{result.camera} · {result.title}</span><span className="font-mono text-[10px] text-verification">{result.confidence}</span><span className="font-mono text-[10px] text-muted-foreground">00:{String(result.at).padStart(2, "0")}</span></Button>)}</div>}
    </div>}
    <div className="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(310px,1fr)]">
      <section className="min-w-0">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h3 className="flex items-center gap-2 text-sm font-semibold"><Camera className="h-4 w-4 text-primary" />Next-Gen VMS & AI Video Matrix</h3><span className="font-mono text-[9px] text-muted-foreground">SHARED DEMO CLOCK · {time.toFixed(1)}s</span></div>
        <div ref={matrixRef} data-testid="uvp-camera-matrix" className="grid grid-cols-2 gap-2 sm:gap-3">{UVP_CAMERAS.map(camera => <article key={camera.id} data-uvp-camera={camera.id} data-matched={highlighted(camera.id)} className={`min-w-0 overflow-hidden rounded-md border-2 transition-colors ${highlighted(camera.id) ? "border-primary shadow-glow" : "border-border"}`}>
          <div className="aspect-video overflow-hidden"><DemoFeed source={camera.source} epoch={epoch} camera={camera.id} {...(camera.source === "incident" ? { onClock: (local: number) => { const elapsed = (performance.now() - epoch) / 1000; setTime(Math.floor(elapsed / INCIDENT_DURATION) * INCIDENT_DURATION + local); } } : {})} /></div>
          <Button variant="ghost" onClick={() => setSelectedCamera(selectedCamera === camera.id ? null : camera.id)} aria-pressed={selectedCamera === camera.id} className="h-auto w-full flex-wrap justify-start gap-1 whitespace-normal px-2 py-2 text-left font-mono text-[9px]"><span className="text-primary">{camera.id}</span><span>· {camera.name}</span></Button>
        </article>)}</div>
        <p className="mt-3 text-[10px] leading-relaxed text-muted-foreground">Recorded demonstration footage · Annotated overlays, preset semantic results and simulated subsystem states. No connected cameras or physical automation.</p>
      </section>
      <aside className="min-w-0 border-t border-border pt-4 xl:border-l xl:border-t-0 xl:pl-5 xl:pt-0"><DigitalTwinMap matrixHeight={matrixHeight} selectedCamera={selectedCamera} onCamera={selectTwinCamera} /></aside>
    </div>
    <TwinControlCards state={twin} time={time} act={act} />
    <TwinPipelines state={twin} time={time} act={act} />
  </div>;
}

export function UvpCommandConsole() {
  const [open, setOpen] = useState(false);
  const { t } = useI18n();
  return <Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild><Button variant="outline" className="mt-5 h-auto whitespace-normal border-primary/60 py-3 text-primary hover:bg-primary/10 hover:shadow-glow">{t("cta.uvp")}<ArrowRight className="h-4 w-4 rtl:rotate-180" /></Button></DialogTrigger><DialogContent className="max-h-[94dvh] w-[calc(100%-24px)] max-w-[1600px] overflow-y-auto p-4 sm:p-6"><DialogHeader className="pr-6"><DialogTitle>Astelytics UVP — Unified Command Console</DialogTitle><DialogDescription>VMS · AI VIDEO ANALYTICS · VISUAL LLM · EMBEDDED GIS · PSIM / SCADA — DEMONSTRATION</DialogDescription></DialogHeader>{open && <ConsoleBody />}</DialogContent></Dialog>;
}