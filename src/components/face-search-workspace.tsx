import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { Database, LoaderCircle, Plus, RotateCcw, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FaceImageInput, loadFaceSample } from "@/components/face-image-input";
import { FaceResultPanel } from "@/components/face-result";
import { DEFAULT_GALLERY_QUERY_ID, FACE_GALLERY_SAMPLES, type GallerySource, type GalleryPhoto } from "@/lib/face-gallery";
import { compressSearchImage, cropGalleryFaces, cropSceneQuery } from "@/lib/face-gallery-crops";
import { PREINDEXED_GALLERY, preindexedBoxes, preindexedRecords } from "@/lib/face-gallery-index";
import type { FaceImage, FaceResult } from "@/lib/face-sandbox";
import { createFaceRequest, type FaceRun } from "@/services/faceRecognitionApi";
import { prepareFaceGallery, enrollFaceGallerySession, searchCachedFaceGallery, endFaceGallerySession } from "@/services/faceRecognitionApi.functions";

type Props = {
  available: boolean; consent: boolean; onConsent: (value: boolean) => void;
  threshold: number; onThreshold: (value: number) => void;
  sources: GallerySource[]; onSources: (sources: GallerySource[]) => void;
  onBusy: (value: boolean) => void;
  onComplete: (result: FaceResult, query: FaceImage, latency: number) => void;
};
const asPhoto = (id: string, image: FaceImage): GalleryPhoto => ({ id, name: image.name.slice(0, 80), image: image.src, width: image.width, height: image.height });
function unwrap<T>(response: { success: true; result: T } | { success: false; message: string }): T {
  if (!response.success) throw new Error(response.message);
  return response.result;
}
export function FaceSearchWorkspace({ available, consent, onConsent, threshold, onThreshold, sources, onSources, onBusy, onComplete }: Props) {
  const [query, setQuery] = useState<FaceImage | null>(null);
  const [presets, setPresets] = useState<FaceImage[]>([]);
  const [presetLoading, setPresetLoading] = useState(true);
  const queryChanged = useRef(false);
  const originalsCache = useRef(new Map<string, FaceImage>());
  const [run, setRun] = useState<FaceRun | null>(null);
  const [faces, setFaces] = useState<GalleryPhoto[]>([]);
  const [busy, setBusy] = useState(false);
  const [enrolling, setEnrolling] = useState(false);
  const [cached, setCached] = useState(true);
  const [retry, setRetry] = useState(0);
  const [phase, setPhase] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [draft, setDraft] = useState<FaceImage | null>(null);
  const [label, setLabel] = useState("");
  const cache = useRef(new Map<string, GalleryPhoto[]>());
  const customSessions = useRef(new Map<string, { tokens: string[]; expires: number; count: number }>());
  const enrollment = useRef<Promise<void> | null>(null);
  const active = useRef(true);
  const prepare = useServerFn(prepareFaceGallery);
  const enroll = useServerFn(enrollFaceGallerySession);
  const search = useServerFn(searchCachedFaceGallery);
  const end = useServerFn(endFaceGallerySession);
  useEffect(() => { active.current = true; return () => { active.current = false; onBusy(false); }; }, [onBusy]);
  useEffect(() => {
    const release = () => {
      const tokens = [...customSessions.current.values()].flatMap(session => session.tokens);
      // Compressed, independently sealed ownership chunks keep close-time requests small.
      for (const token of tokens) navigator.sendBeacon("/api/public/face-gallery/end", new Blob([JSON.stringify({ tokens: [token] })], { type: "application/json" }));
    };
    const restore = (event: PageTransitionEvent) => { if (event.persisted) setRetry(value => value + 1); };
    window.addEventListener("pagehide", release);
    window.addEventListener("pageshow", restore);
    return () => {
      window.removeEventListener("pagehide", release);
      window.removeEventListener("pageshow", restore);
      const tokens = [...customSessions.current.values()].flatMap(session => session.tokens);
      customSessions.current.clear();
      if (tokens.length) void end({ data: { tokens } }).catch(() => {
        for (const token of tokens) navigator.sendBeacon("/api/public/face-gallery/end", new Blob([JSON.stringify({ tokens: [token] })], { type: "application/json" }));
      });
    };
  }, [end]);
  useEffect(() => {
    let cancelled = false;
    void Promise.all(FACE_GALLERY_SAMPLES.map(async source => {
      const original = await loadFaceSample(source);
      const portrait = await cropSceneQuery(original, source.crop);
      const records = preindexedRecords([source.id]);
      const thumbnails = await cropGalleryFaces(asPhoto(source.id, original), preindexedBoxes(source.id));
      return { original, portrait, id: source.id, thumbnails: thumbnails.map((photo, index) => ({ ...photo, id: records[index]?.galleryId ?? photo.id, name: records[index]?.name ?? photo.name })) };
    })).then(loaded => {
      if (cancelled) return;
      loaded.forEach(item => { originalsCache.current.set(item.id, item.original); cache.current.set(item.id, item.thumbnails); });
      setFaces(sources.flatMap(source => cache.current.get(source.id) ?? []));
      setPresets(loaded.map(item => item.portrait));
      const defaultQuery = loaded.find(item => item.id === DEFAULT_GALLERY_QUERY_ID)?.portrait;
      if (!queryChanged.current && defaultQuery) setQuery(defaultQuery);
    }).catch(failure => {
      if (!cancelled) setError(failure instanceof Error ? failure.message : "Query portraits could not be loaded. Reload to retry.");
    }).finally(() => { if (!cancelled) setPresetLoading(false); });
    return () => { cancelled = true; };
  }, []);
  function chooseQuery(image: FaceImage | null) {
    queryChanged.current = true; setQuery(image); setRun(null); setError("");
  }
  useEffect(() => {
    let cancelled = false;
    const prior = enrollment.current;
    const task = async () => {
      await prior;
      if (cancelled) return;
      setError(""); setRun(null); setNotice("");
      try {
        const selected = new Set(sources.map(source => source.id));
        for (const [id, session] of customSessions.current) {
          if (!consent || !selected.has(id) || session.expires <= Date.now()) {
            unwrap(await end({ data: { tokens: session.tokens } }));
            customSessions.current.delete(id);
          }
        }
        const custom = sources.filter(source => !PREINDEXED_GALLERY.sources.some(scene => scene.id === source.id));
        setFaces(sources.flatMap(source => cache.current.get(source.id) ?? []));
        if (!consent || !available || cancelled) { setCached(!custom.length); return; }
        const missing = custom.filter(source => !customSessions.current.has(source.id));
        if (!missing.length) { setCached(true); return; }
        setEnrolling(true); setCached(false);
        // Only newly added custom sources are detected/enrolled; unchanged sessions
        // and the permanent five-scene index never enter this path.
        for (const source of missing) {
          setPhase(`DETECTING ${source.name.toUpperCase()}…`);
          const original = asPhoto(source.id, await compressSearchImage(source.image ?? await loadFaceSample(source)));
          if (cancelled) return;
          if (!cache.current.has(source.id)) {
            const detections = unwrap(await prepare({ data: { sources: [original], consent: true } }));
            const boxes = detections[0]?.boxes;
            if (!boxes) throw new Error(`No detection response for ${source.name}.`);
            cache.current.set(source.id, await cropGalleryFaces(original, boxes));
          }
          if (cancelled) return;
          const gallery = cache.current.get(source.id) ?? [];
          if (!gallery.length) throw new Error(`No valid faces found in ${source.name}.`);
          setPhase(`ENROLLING ${gallery.length} CUSTOM FACES…`);
          const result = unwrap(await enroll({ data: { gallery, consent: true } }));
          if (cancelled) { unwrap(await end({ data: { tokens: result.tokens } })); return; }
          customSessions.current.set(source.id, { tokens: result.tokens, expires: result.expires, count: result.count });
        }
        setFaces(sources.flatMap(source => cache.current.get(source.id) ?? []));
        setCached(true);
        setNotice(`${[...customSessions.current.values()].reduce((sum, session) => sum + session.count, 0)} custom faces cached in session`);
      } catch (failure) {
        if (!cancelled) setError(failure instanceof Error ? failure.message : "Gallery enrollment failed. Please retry.");
      } finally { if (!cancelled) { setEnrolling(false); setPhase(""); } }
    };
    const pending = task(); enrollment.current = pending;
    return () => { cancelled = true; };
  }, [sources, consent, available, presetLoading, retry, prepare, enroll, end]);
  useEffect(() => {
    if (!cached || !customSessions.current.size) return;
    const expires = Math.min(...[...customSessions.current.values()].map(session => session.expires));
    const timer = window.setTimeout(() => setRetry(value => value + 1), Math.max(0, expires - Date.now()));
    return () => window.clearTimeout(timer);
  }, [cached, retry]);
  async function analyze() {
    const sessions = [...customSessions.current.values()];
    if (!query || !consent || !available || busy || enrolling || !cached) return;
    if (sessions.some(session => session.expires <= Date.now())) { setRetry(value => value + 1); return; }
    setBusy(true); onBusy(true); setError(""); setRun(null);
    const start = performance.now();
    try {
      setPhase("SEARCHING CACHED GALLERY…");
      const compressed = await compressSearchImage(query);
      if (!active.current) return;
      const defaultSourceIds = sources.flatMap(source => {
        const match = FACE_GALLERY_SAMPLES.find(scene => scene.id === source.id);
        return match ? [match.id as "gallery-city" | "gallery-grid-a" | "gallery-grid-b" | "gallery-airport" | "gallery-crowd"] : [];
      });
      const result = unwrap(await search({ data: { query: asPhoto("query", compressed), tokens: sessions.flatMap(session => session.tokens), defaultSourceIds, threshold, consent: true } }));
      if (!active.current) return;
      const latency = Math.round(performance.now() - start);
      setRun({ result, request: createFaceRequest("FACE SEARCH", [query], threshold, 5, true), mode: "external", latency });
      onComplete(result, query, latency);
    } catch (failure) {
      if (active.current) setError(failure instanceof Error ? failure.message : "Gallery search failed. Please retry.");
    } finally { if (active.current) { setBusy(false); onBusy(false); setPhase(""); } }
  }
  function addPhoto() {
    if (!draft) return;
    const name = (label.trim() || draft.name).slice(0, 80);
    const image = { ...draft, name };
    onSources([...sources, { id: `upload-${crypto.randomUUID()}`, name, url: image.src, image }]);
    setRun(null); setAddOpen(false); setDraft(null); setLabel("");
  }
  return <div className="grid min-w-0 lg:grid-cols-2">
    <section className="min-w-0 p-4" aria-label="Face database search">
      <div className="mb-3 flex items-center justify-between"><h2 className="font-mono text-xs font-semibold">INPUT</h2><span className="font-mono text-[9px] text-primary">1:N · DATABASE SEARCH</span></div>
      <FaceImageInput label="Query Face" image={query} onChange={chooseQuery} disabled={busy} scanning={busy} hideSamples />
      <p className="mb-1.5 mt-2 font-mono text-[9px] text-muted-foreground">SAMPLE PORTRAITS</p>
      <div className="grid grid-cols-5 gap-2 py-0.5" aria-label="Sample portraits for Query Face" aria-busy={presetLoading}>
        {FACE_GALLERY_SAMPLES.map((source, index) => {
          const portrait = presets[index];
          return <Button key={source.id} variant="ghost" disabled={busy || !portrait} title={`Query ${index + 1} · ${source.name}`} aria-label={`Use Query ${index + 1} from ${source.name}`} aria-pressed={query?.sampleId === source.id} className={`relative aspect-square h-auto min-w-0 overflow-hidden rounded-md border bg-secondary/20 p-0 ${query?.sampleId === source.id ? "border-primary ring-2 ring-primary" : "border-border"}`} onClick={() => { if (portrait) chooseQuery(portrait); }}>
            {portrait ? <img src={portrait.src} alt={`Query ${index + 1} · ${source.name}`} className="h-full w-full object-contain" /> : <LoaderCircle className="h-4 w-4 animate-spin text-primary" />}
          </Button>;
        })}
      </div>
      <div className="mb-3 mt-5 flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-sm font-semibold"><Database className="h-4 w-4 text-primary" />Search Gallery (Database)</h3>
        <Button variant="outline" size="sm" disabled={busy || enrolling} onClick={() => setAddOpen(true)} className="font-mono text-[10px]"><Plus className="h-3 w-3" />Add to Gallery</Button>
      </div>
      <p role="status" aria-label="Gallery cache status" className={`mb-2 flex items-center gap-2 font-mono text-[9px] ${cached ? "text-primary" : "text-muted-foreground"}`}>{enrolling && <LoaderCircle className="h-3 w-3 animate-spin" />}{sources.length} SOURCE PHOTOS · {enrolling ? (phase || "PREPARING CUSTOM GALLERY…") : cached ? sources.every(source => PREINDEXED_GALLERY.sources.some(scene => scene.id === source.id)) ? "PRE-INDEXED DATABASE (INSTANT SEARCH)" : "PRE-INDEXED + CACHED IN SESSION" : consent ? "CUSTOM PHOTOS NOT CACHED" : "CUSTOM PHOTOS AWAITING CONSENT"}</p>
      <div className="grid grid-cols-3 gap-2 p-1 sm:grid-cols-5" aria-label="Search gallery photos">
        {sources.map(source => <article key={source.id} className="relative min-w-0 overflow-hidden rounded-md border border-border bg-secondary/20">
          <img src={source.url} alt={source.name} className="aspect-video w-full object-cover" loading="lazy" />
          <span className="block w-full px-1.5 py-1.5 font-mono text-[9px] leading-snug" title={source.name}>{source.name}</span>
          <Button variant="outline" size="icon" disabled={busy || enrolling} className="absolute right-1 top-1 h-5 w-5 bg-background/80" title={`Remove ${source.name} from gallery`} aria-label={`Remove ${source.name} from gallery`} onClick={() => { onSources(sources.filter(item => item.id !== source.id)); setRun(null); }}><X className="h-3 w-3" /></Button>
        </article>)}
      </div>
      {!sources.length && <Button variant="outline" className="mt-2" onClick={() => onSources([...FACE_GALLERY_SAMPLES])}>Restore sample gallery</Button>}
      <label className="mt-4 block text-xs text-muted-foreground">Similarity threshold <span className="float-right font-mono text-primary">{threshold}%</span><input aria-label="Similarity threshold" aria-valuetext={`${threshold}%`} type="range" min={0} max={100} step={1} value={threshold} onChange={event => onThreshold(Number(event.target.value))} className="mt-3 w-full accent-primary" /></label>
      <Button onClick={() => void analyze()} disabled={busy || enrolling || !cached || !available || !consent || !query || !sources.length} className="mt-3 h-11 w-full font-mono text-xs">{busy || enrolling ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}{busy || enrolling ? phase || "PREPARING GALLERY…" : "RUN ANALYSIS"}</Button>
      {!consent && <p className="mt-2 text-center text-[11px] leading-snug text-muted-foreground">Please accept the consent checkbox below to start.</p>}
      <div className="mt-3 flex items-start gap-3"><Checkbox id="gallery-processing-consent" checked={consent} disabled={busy} onCheckedChange={value => onConsent(value === true)} /><label htmlFor="gallery-processing-consent" className="text-[11px] leading-snug text-muted-foreground">I am authorized to use these photos and consent to query processing by the configured provider. The five sample scenes are already indexed in a persistent demonstration database. Custom photos are enrolled after consent for this session only; cleanup is requested on removal, consent withdrawal or close. Provider retention is not guaranteed. <Link to="/privacy" className="text-primary underline">Privacy notice</Link></label></div>
      {!cached && !enrolling && consent && error && <Button variant="outline" size="sm" onClick={() => setRetry(value => value + 1)} className="mt-2"><RotateCcw className="h-3 w-3" />Retry Gallery</Button>}
      {error && <p role="alert" className="mt-3 text-xs text-destructive">{error}</p>}
      {notice && <p role="status" className="mt-3 font-mono text-[10px] text-muted-foreground">{notice}</p>}
      <p className="mt-4 text-[10px] leading-relaxed text-muted-foreground">Sample scenes are pre-indexed; only custom additions require enrollment. Webcam recognition sends periodic frames; passive liveness captures five sequential frames. No illustrative biometric results are generated.</p>
    </section>
    <FaceResultPanel module="FACE SEARCH" run={run} images={query ? [query] : []} threshold={threshold} busy={busy} gallery={faces} />
    <Dialog open={addOpen} onOpenChange={open => { setAddOpen(open); if (!open) { setDraft(null); setLabel(""); } }}><DialogContent><DialogHeader><DialogTitle>Add to Gallery</DialogTitle><DialogDescription>Upload or capture a photo · Enrolled after consent</DialogDescription></DialogHeader>{addOpen && <FaceImageInput label="Gallery Photo" image={draft} onChange={setDraft} hideSamples />}<label className="text-xs text-muted-foreground" htmlFor="gallery-photo-label">Label / ID</label><Input id="gallery-photo-label" value={label} maxLength={80} onChange={event => setLabel(event.target.value)} placeholder={draft?.name || "Gallery portrait"} /><Button disabled={!draft} onClick={addPhoto}><Plus className="h-4 w-4" />Add photo</Button></DialogContent></Dialog>
  </div>;
}
