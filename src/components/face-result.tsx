import { useEffect, useRef, useState } from "react";
import { CheckCircle2, ChevronDown, ChevronUp, ScanFace } from "lucide-react";
import { faceVerdict, filterFaceHits, type FaceImage, type InferenceModule } from "@/lib/face-sandbox";
import type { FaceRun } from "@/services/faceRecognitionApi";
import type { GalleryPhoto } from "@/lib/face-gallery";
import { useTheme } from "@/components/theme-provider";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
function DetectionCanvas({ image, run }: { image: FaceImage; run: FaceRun }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { theme } = useTheme();
  useEffect(() => {
    let cancelled = false;
    const photo = new Image(); photo.src = image.src;
    photo.onload = () => {
      const canvas = ref.current; if (!canvas || cancelled) return;
      const context = canvas.getContext("2d"); if (!context) return;
      // Render at device resolution so thin boxes stay crisp in dense crowds.
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssWidth = Math.min(image.width, 800); const cssHeight = cssWidth * image.height / image.width;
      canvas.width = Math.round(cssWidth * dpr); canvas.height = Math.round(cssHeight * dpr);
      canvas.style.width = `${cssWidth}px`; canvas.style.aspectRatio = `${image.width} / ${image.height}`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0); context.imageSmoothingQuality = "high";
      context.drawImage(photo, 0, 0, cssWidth, cssHeight);
      const color = getComputedStyle(canvas).getPropertyValue("--primary").trim();
      const boxes = run.result.boxes ?? (run.result.box ? [run.result.box] : []);
      const dense = boxes.length >= 20;
      context.strokeStyle = color; context.fillStyle = color; context.lineWidth = dense ? 1 : 2;
      boxes.forEach((box, index) => {
        const [x, y, w, h] = [box[0] * cssWidth, box[1] * cssHeight, box[2] * cssWidth, box[3] * cssHeight];
        context.strokeRect(Math.round(x) + .5, Math.round(y) + .5, Math.round(w), Math.round(h));
        // Small index tags only when faces are large enough to keep them legible and non-overlapping.
        if (!dense || w >= 28) {
          const label = String(index + 1); context.font = `600 ${dense ? 8 : 10}px ui-monospace, monospace`;
          const tw = context.measureText(label).width + 4; const th = dense ? 10 : 13;
          context.globalAlpha = .85; context.fillRect(x, Math.max(0, y - th), tw, th); context.globalAlpha = 1;
          context.fillStyle = getComputedStyle(canvas).getPropertyValue("--primary-foreground").trim(); context.fillText(label, x + 2, Math.max(th, y) - 2.5); context.fillStyle = color;
        }
      });
      for (const [x,y] of run.result.points ?? []) { context.beginPath(); context.arc(x * cssWidth, y * cssHeight, 2.5, 0, Math.PI * 2); context.fill(); }
    };
    return () => { cancelled = true; };
  }, [image, run, theme]);
  return <canvas ref={ref} aria-label="Face detection result" className="mx-auto max-h-[420px] max-w-full object-contain" />;
}
function Score({ title, score, threshold }: { title: string; score: number; threshold: number }) {
  return <div className="py-5"><p className="text-xs text-muted-foreground">{title}</p><p className="my-3 font-mono text-4xl font-semibold text-primary">{score.toFixed(1)}<span className="text-xl">%</span></p><div className="relative h-2 rounded-sm bg-secondary"><div className="h-full rounded-sm bg-primary" style={{ width: `${score}%` }} /><span className="absolute -top-1 h-4 w-px bg-warning" style={{ left: `${threshold}%` }} /></div><p className="mt-2 font-mono text-[9px] text-muted-foreground">THRESHOLD · {threshold}%</p></div>;
}
export function FaceResultPanel({ module, run, images, threshold, busy, gallery = [] }: { module: InferenceModule; run: FaceRun | null; images: FaceImage[]; threshold: number; busy: boolean; gallery?: GalleryPhoto[] }) {
  const result = run?.result;
  const primary = images[0];
  const matched = module === "FACE VERIFICATION" || module === "FACE SEARCH" || module === "FACE RECOGNITION"
    ? result?.similarity !== undefined && faceVerdict(result.similarity, threshold)
    : result?.decision ?? (result?.similarity !== undefined && faceVerdict(result.similarity, threshold));
  const hits = result ? module === "FACE SEARCH" ? [...(result.hits ?? [])].sort((a,b) => b.score - a.score) : filterFaceHits(result, threshold) : [];
  return <section className="flex min-w-0 flex-col border-t border-border p-5 sm:p-7 lg:border-l lg:border-t-0" aria-label="Result panel">
    <div className="mb-5 flex items-center justify-between"><h2 className="font-mono text-xs font-semibold">RESULT</h2><span className={`font-mono text-[9px] ${run?.mode === "external" ? "text-verification" : "text-warning"}`}>{busy ? "PROCESSING…" : run ? `API · ${run.latency}ms` : "AWAITING INPUT"}</span></div>
    {!run || !result ? <div className="flex min-h-96 flex-1 flex-col items-center justify-center gap-4 text-muted-foreground"><ScanFace className={`h-16 w-16 text-primary/30 ${busy ? "animate-pulse motion-reduce:animate-none" : ""}`} /><p className="text-sm">{busy ? "Running API check…" : "No analysis yet"}</p></div> : <div aria-live="polite">

      {module === "FACE DETECTION" && primary && <><div className="flex min-h-64 justify-center overflow-hidden rounded-md border border-border bg-secondary/20 p-3"><DetectionCanvas image={primary} run={run} /></div><div className="mt-4 grid grid-cols-3 gap-3 border-b border-border pb-4 font-mono text-[10px]"><div><p className="text-muted-foreground">FACES</p><p className="mt-2 text-primary">{result.faceCount ?? "—"}</p></div><div><p className="text-muted-foreground">AVG. CONFIDENCE</p><p className="mt-2 text-verification">{result.scores?.length ? `${(result.scores.reduce((sum, value) => sum + value, 0) / result.scores.length * 100).toFixed(1)}%` : "—"}</p></div><div><p className="text-muted-foreground">PROCESSING</p><p className="mt-2 text-primary">{run.latency} ms</p></div></div>{(result.boxes?.length ?? 0) <= 1 && <p className="mt-3 break-words font-mono text-[10px] text-muted-foreground">NORMALIZED BOX [x, y, w, h] · {JSON.stringify(result.box ?? [])}</p>}</>}
      {module === "FACE VERIFICATION" && <><div className="flex h-40 justify-center gap-4">{images.map((image,i) => <img key={i} src={image.src} alt={i === 0 ? "Reference result" : "Probe result"} className="h-full min-w-0 max-w-[45%] rounded-md object-contain" />)}</div>{result.similarity === undefined ? <p className="py-5 text-muted-foreground">No match returned.</p> : <><Score title="1:1 face similarity" score={result.similarity} threshold={threshold} /><p className={`flex items-center gap-2 border-t border-border pt-4 font-mono text-sm ${matched ? "text-verification" : "text-warning"}`}><CheckCircle2 className="h-4 w-4" />{matched ? "MATCH VERIFIED" : "NO MATCH"}</p></>}</>}
      {module === "FACE SEARCH" && <RankedSearchResults run={run} threshold={threshold} gallery={gallery} />}
      {module === "FACE RECOGNITION" && <><p className="mb-4 text-xs text-muted-foreground">1:N · Shared demo gallery</p>{hits.length === 0 ? <p className="py-6 text-sm text-muted-foreground">No identities meet the similarity threshold.</p> : hits.slice(0,1).map((hit,i) => <article key={hit.id} className="mb-3 rounded-md border border-border bg-secondary/20 p-4"><div className="flex items-start justify-between gap-3"><div><span className="font-mono text-[9px] text-muted-foreground">RANK {String(i+1).padStart(2,"0")} · ID #{hit.id}</span><h3 className="mt-2 font-semibold">{hit.name}</h3></div><span className="font-mono text-lg text-verification">{hit.score}%</span></div>{(hit.camera || hit.timestamp) && <p className="mt-3 font-mono text-[10px] text-muted-foreground">{hit.camera} {hit.timestamp}</p>}<p className="mt-2 text-[10px] text-muted-foreground">Enrolled: {hit.enrolled}</p></article>)}</>}
      {module === "LIVENESS DETECTION" && <>{primary && <img src={primary.src} alt="Liveness input portrait" className="mx-auto h-44 max-w-full rounded-md object-contain" />}<p className="mt-5 border-t border-border pt-4 font-mono text-sm text-primary">{result.assessment === "likely_live" ? "LIKELY LIVE" : result.assessment === "suspected_spoof" ? "SUSPECTED SPOOF" : "INCONCLUSIVE"}</p><p className="mt-3 text-xs text-muted-foreground">Passive photo liveness · Five sequential frames · At least four consistent results required.</p><dl className="mt-4">{result.livenessFrames?.map((frame, index) => <div key={index} className="flex justify-between border-b border-border py-2 font-mono text-[10px]"><dt>Frame {index + 1} · {frame.result}</dt><dd>{frame.liveScore}</dd></div>)}</dl></>}
      {module === "FACE ATTRIBUTES" && <>{primary && <img src={primary.src} alt="Attributes input portrait" className="mx-auto mb-5 h-44 max-w-full rounded-md object-contain" />}{result.faces?.map((face,index) => <div key={index} className="mb-5"><p className="font-mono text-[10px] text-primary">FACE {index + 1}</p><dl>{Object.entries(face.attributes).map(([key,value]) => <div key={key} className="flex justify-between gap-4 border-b border-border py-3 text-xs"><dt className="text-muted-foreground">{key}</dt><dd className="break-words text-right font-mono text-primary">{value}</dd></div>)}</dl>{Object.keys(face.attributes).length === 0 && <p className="mt-3 text-xs text-muted-foreground">No whitelisted attributes returned for this face.</p>}</div>)}{!result.faces?.length && <p className="text-xs text-muted-foreground">No faces returned.</p>}</>}
    </div>}
    {run && <details className="mt-6 border-t border-border pt-4"><summary className="cursor-pointer font-mono text-[10px] text-primary">API Request / JSON Response</summary><p className="my-3 text-[10px] text-muted-foreground">Image base64 values abbreviated; settings are shown below; the server sends binary images to the configured provider. No credentials are displayed.</p><p className="mb-2 font-mono text-[9px] text-muted-foreground">REQUEST · SERVER ACTION</p><pre className="max-h-44 overflow-auto rounded-md bg-secondary/30 p-3 font-mono text-[10px]">{JSON.stringify({ ...run.request, images: run.request.images.map(src => `${src.slice(0,40)}… [${src.length} characters]`) },null,2)}</pre><p className="mb-2 mt-4 font-mono text-[9px] text-muted-foreground">NORMALIZED API RESPONSE</p><pre className="max-h-60 overflow-auto rounded-md bg-secondary/30 p-3 font-mono text-[10px]">{JSON.stringify(run.result,null,2)}</pre></details>}
  </section>;
}

function RankedSearchResults({ run, threshold, gallery }: { run: FaceRun; threshold: number; gallery: GalleryPhoto[] }) {
  const { t } = useI18n();
  const [disclosure, setDisclosure] = useState({ run, threshold, expanded: false });
  // Reset synchronously so even returning to an earlier threshold cannot reopen candidates.
  const current = disclosure.run === run && disclosure.threshold === threshold;
  if (!current) setDisclosure({ run, threshold, expanded: false });
  const expanded = current && disclosure.expanded;
  const ranked = [...(run.result.hits ?? [])].sort((a, b) => b.score - a.score);
  const matches = filterFaceHits(run.result, threshold);
  const candidates = ranked.filter(hit => !faceVerdict(hit.score, threshold));
  const renderHit = (hit: typeof ranked[number], index: number) => {
    const face = gallery.find(photo => photo.id === hit.galleryId);
    const match = faceVerdict(hit.score, threshold);
    return <article key={hit.id} className="mb-2 flex items-center gap-3 rounded-md border border-border bg-secondary/20 p-3">
      {face && <img src={face.image} alt={hit.name} className="h-14 w-14 shrink-0 rounded object-cover" />}
      <div className="min-w-0 flex-1"><p className="break-all font-mono text-[9px] text-muted-foreground">RANK {String(index + 1).padStart(2, "0")} · ID #{hit.id}</p><h3 className="mt-1 break-words text-sm font-semibold">{hit.name}</h3></div>
      <div className="shrink-0 text-end"><p className="font-mono text-base text-primary">{hit.score.toFixed(1)}%</p><p className={`mt-1 font-mono text-[9px] ${match ? "text-verification" : "text-warning"}`}>{match ? "MATCH" : "NO MATCH"}</p></div>
    </article>;
  };
  return <>
    <div className="mb-4 flex flex-wrap justify-between gap-2 font-mono text-[10px]"><span className="text-primary">1:N · RANKED DATABASE RESULTS</span><span className="text-muted-foreground">{matches.length} MATCHES · {threshold}% THRESHOLD</span></div>
    {run.result.warning && <p role="status" className="mb-3 text-xs text-warning">{run.result.warning}</p>}
    <div className="max-h-[720px] overflow-y-auto" aria-label="Ranked database matches">
      {matches.length ? matches.map(renderHit) : <p role="status" className="py-6 text-sm text-muted-foreground">{t("faceSearch.noMatches", { threshold })}</p>}
    </div>
    {candidates.length > 0 && <>
      <Button variant="ghost" aria-expanded={expanded} aria-controls="below-threshold-candidates" onClick={() => setDisclosure({ run, threshold, expanded: !expanded })} className="mt-3 h-auto w-full justify-start whitespace-normal py-2 text-start text-xs text-muted-foreground">
        {expanded ? <ChevronUp className="h-4 w-4 shrink-0" /> : <ChevronDown className="h-4 w-4 shrink-0" />}
        {t(expanded ? "faceSearch.hideCandidates" : "faceSearch.showCandidates", { count: candidates.length })}
      </Button>
      <div id="below-threshold-candidates" hidden={!expanded} className="mt-3 max-h-[720px] overflow-y-auto">{expanded && candidates.map((hit, index) => renderHit(hit, matches.length + index))}</div>
    </>}
  </>;
}