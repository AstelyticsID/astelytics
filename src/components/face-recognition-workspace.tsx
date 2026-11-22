import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Camera, Check, ImagePlus, LoaderCircle, Play, Square, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { loadFaceSample } from "@/components/face-image-input";
import { useFaceCamera } from "@/hooks/use-face-camera";
import { canCaptureCameraFrame } from "@/lib/face-camera";
import { faceVerdict, validateFaceUpload, type FaceImage, type FaceResult } from "@/lib/face-sandbox";
import { recognitionStatus } from "@/lib/face-recognition-loop";
import { createRecognitionSession, recognitionSecondsRemaining, recognitionSessionSchema, type RecognitionSession } from "@/lib/face-recognition-session";
import { startFaceRecognition, recognizeFaceFrame, endFaceRecognition } from "@/services/faceRecognitionApi.functions";

type MatchCard = { id: string; score: number; reference: FaceImage; captured: FaceImage; time: string };
type Props = {
  available: boolean;
  reference: FaceImage | null;
  onReference: (image: FaceImage) => void;
  threshold: number;
  onThreshold: (threshold: number) => void;
  consent: boolean;
  onConsent: (consent: boolean) => void;
  onBusy: (busy: boolean) => void;
  cleanupGate: { current: Promise<void> | null };
  onComplete: (result: FaceResult, image: FaceImage, elapsed: number) => void;
};
function unwrap<T>(response: { success: true; result: T } | { success: false; message: string }): T {
  if (!response.success) throw new Error(response.message);
  return response.result;
}

export function FaceRecognitionWorkspace(props: Props) {
  const camera = useFaceCamera();
  const enroll = useServerFn(startFaceRecognition);
  const recognize = useServerFn(recognizeFaceFrame);
  const end = useServerFn(endFaceRecognition);
  const fileInput = useRef<HTMLInputElement>(null);
  const sessionId = useRef<RecognitionSession | null>(null);
  const controller = useRef<ReturnType<typeof createRecognitionSession> | null>(null);
  const mounted = useRef(true);
  const latest = useRef(props); latest.current = props;
  const [phase, setPhase] = useState<"idle" | "enrolling" | "starting" | "scanning" | "stopping">("idle");
  const [remaining, setRemaining] = useState(60);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [result, setResult] = useState<FaceResult | null>(null);
  const [matches, setMatches] = useState<MatchCard[]>([]);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const running = phase !== "idle";
  const visibleMatches = matches.filter(match => faceVerdict(match.score, props.threshold));

  useEffect(() => {
    mounted.current = true;
    const pagehide = () => {
      void controller.current?.stop().catch(() => {});
      if (sessionId.current) navigator.sendBeacon("/api/public/face-session/end", new Blob([JSON.stringify(sessionId.current)], { type: "application/json" }));
    };
    window.addEventListener("pagehide", pagehide);
    return () => {
      mounted.current = false;
      window.removeEventListener("pagehide", pagehide);
      if (controller.current) {
        const cleanup = controller.current.stop();
        latest.current.cleanupGate.current = cleanup;
        void cleanup.catch(() => {});
      }
      latest.current.onBusy(false);
    };
  }, []);
  useEffect(() => {
    if (startedAt === null || phase !== "scanning") return;
    const timer = setInterval(() => setRemaining(recognitionSecondsRemaining(startedAt, performance.now())), 100);
    return () => clearInterval(timer);
  }, [startedAt, phase]);

  async function upload(file: File | undefined) {
    if (!file || running) return;
    const invalid = validateFaceUpload(file);
    if (invalid) { setError(invalid); return; }
    setUploading(true); setError("");
    const url = URL.createObjectURL(file);
    try {
      const image = await loadFaceSample({ id: "recognition-reference", name: file.name, url });
      if (mounted.current) { props.onReference(image); setMatches([]); setResult(null); }
    } catch (failure) { if (mounted.current) setError(failure instanceof Error ? failure.message : "This photo could not be opened."); }
    finally { URL.revokeObjectURL(url); if (mounted.current) setUploading(false); }
  }

  async function stop() {
    if (!controller.current) return;
    try { await controller.current.stop(); }
    catch (failure) { if (mounted.current) setError(failure instanceof Error ? failure.message : "Session cleanup could not be confirmed."); }
  }
  function start() {
    const reference = props.reference;
    if (controller.current || !reference || !props.consent || !props.available) return;
    setError(""); setResult(null); setMatches([]); setRemaining(60); setStartedAt(null);
    setPhase("enrolling"); props.onBusy(true);
    const task = createRecognitionSession({
      enroll: async () => {
        // A rapid return to this tab must not race the previous cookie cleanup.
        const previousCleanup = latest.current.cleanupGate.current;
        if (previousCleanup) {
          await previousCleanup;
          if (latest.current.cleanupGate.current === previousCleanup) latest.current.cleanupGate.current = null;
        }
        if (sessionId.current) {
          unwrap(await end({ data: sessionId.current }));
          sessionId.current = null;
        }
        return recognitionSessionSchema.parse(unwrap(await enroll({ data: { image: reference.src, consent: true } })));
      },
      onSession: session => { sessionId.current = session; },
      prepare: async () => {
        if (mounted.current) setPhase("starting");
        await camera.start();
        if (!camera.stream.current) throw new Error("Camera unavailable. Allow camera access and retry.");
        await camera.waitUntilReady(() => mounted.current && Boolean(controller.current?.isActive()));
      },
      onReady: () => {
        if (mounted.current) { setPhase("scanning"); setStartedAt(performance.now()); }
      },
      scan: async session => {
        await camera.waitUntilReady(() => mounted.current && Boolean(controller.current?.isActive()));
        const video = camera.video.current;
        if (!video || !canCaptureCameraFrame(video) || !controller.current?.isActive()) return;
        const began = performance.now();
        const canvas = document.createElement("canvas");
        const scale = Math.min(1, 1280 / Math.max(video.videoWidth, video.videoHeight));
        canvas.width = Math.round(video.videoWidth * scale); canvas.height = Math.round(video.videoHeight * scale);
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Camera capture is unavailable.");
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const captured = { src: canvas.toDataURL("image/jpeg", .8), name: "Live captured face", width: canvas.width, height: canvas.height };
        const output = unwrap(await recognize({ data: { image: captured.src, consent: true, threshold: latest.current.threshold, ...session } }));
        if (!mounted.current || !controller.current?.isActive()) return;
        setResult(output); setError("");
        const hit = output.hits?.find(item => item.id === session.referenceId);
        if (hit && faceVerdict(hit.score, latest.current.threshold)) {
          const match = { id: hit.id, score: hit.score, reference, captured, time: new Date().toLocaleTimeString() };
          setMatches(previous => [match, ...previous.filter(item => item.id !== hit.id)]);
        }
        latest.current.onComplete(output, captured, performance.now() - began);
      },
      end: async session => {
        unwrap(await end({ data: session }));
        if (sessionId.current?.sessionId === session.sessionId) sessionId.current = null;
      },
      onStop: () => {
        camera.stop();
        if (mounted.current) { setPhase("stopping"); setRemaining(0); setStartedAt(null); }
      },
      onError: failure => {
        if (mounted.current) setError(failure instanceof Error ? failure.message : "Recognition request failed.");
      },
    });
    controller.current = task;
    void task.done.finally(() => {
      if (controller.current === task) controller.current = null;
      if (mounted.current) { setPhase("idle"); latest.current.onBusy(false); }
    });
  }

  const matched = result?.similarity !== undefined && faceVerdict(result.similarity, props.threshold);
  const statusText = error || camera.error ? "REQUEST FAILED" : phase === "enrolling" ? "ENROLLING REFERENCE…" : phase === "starting" ? "STARTING CAMERA…" : phase === "stopping" ? "ENDING SESSION…" : phase === "scanning" ? `${matched ? "MATCH DETECTED" : "SCANNING"} · ${remaining}s` : "SESSION STOPPED";
  return <div aria-label="Inline live face recognition">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3 font-mono text-[10px]">
      <span className="flex items-center gap-2 text-primary"><span className="h-1.5 w-1.5 rounded-full bg-primary" />LIVE 1:N RECOGNITION · DEMO LIST</span>
      <span role="status" className={error || camera.error ? "text-destructive" : matched && running ? "text-verification" : "text-muted-foreground"}>{statusText}</span>
    </div>
    <div className="grid min-w-0 divide-y divide-border lg:grid-cols-[0.85fr_1.3fr_1fr] lg:divide-x lg:divide-y-0">
      <section className="min-w-0 p-4" aria-labelledby="recognition-reference-heading">
        <h2 id="recognition-reference-heading" className="mb-4 font-mono text-xs font-semibold">REFERENCE FACE</h2>
        <input ref={fileInput} type="file" aria-label="Upload reference face" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={running || uploading} onChange={event => { void upload(event.target.files?.[0]); event.target.value = ""; }} />
        <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded border border-border bg-secondary/20">
          {props.reference ? <img src={props.reference.src} alt="Enrolled reference face" className="h-full w-full object-contain" /> : <ImagePlus className="h-10 w-10 text-muted-foreground" />}
        </div>
        <Button variant="outline" onClick={() => fileInput.current?.click()} disabled={running || uploading} className="mt-3 h-9 w-full font-mono text-[10px]">{uploading ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}{props.reference ? "REPLACE" : "UPLOAD REFERENCE"}</Button>
        <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">The reference face is temporarily enrolled for this session. Only its session-owned record is removed on stop.</p>
        <label className="mt-5 block text-xs text-muted-foreground">Similarity threshold <span className="float-right font-mono text-primary">{props.threshold}%</span><input aria-label="Similarity threshold" aria-valuetext={`${props.threshold}%`} type="range" min={0} max={100} step={1} value={props.threshold} onChange={event => props.onThreshold(Number(event.target.value))} className="mt-3 w-full accent-primary" /></label>
      </section>
      <section className="min-w-0 p-4" aria-labelledby="recognition-camera-heading">
        <h2 id="recognition-camera-heading" className="mb-4 flex items-center justify-between font-mono text-xs font-semibold"><span>LIVE CAMERA</span><span className="text-[9px] font-normal text-muted-foreground">{camera.ready ? "LIVE" : "OFFLINE"}</span></h2>
        <div className="relative aspect-[4/3] overflow-hidden rounded border border-border bg-secondary/20">
          <video ref={camera.videoRef} autoPlay playsInline muted aria-label="Live recognition camera" className="h-full w-full object-cover" />
          {!camera.ready && <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-background/80 text-muted-foreground">{running ? <LoaderCircle className="h-8 w-8 animate-spin text-primary" /> : <Camera className="h-10 w-10" />}<span className="font-mono text-[10px]">{phase === "enrolling" ? "ENROLLING REFERENCE" : phase === "starting" ? "STARTING CAMERA" : "CAMERA OFF"}</span></div>}
          {camera.ready && <span className="absolute left-3 top-3 flex items-center gap-1.5 rounded border border-primary/40 bg-background/80 px-2 py-1 font-mono text-[9px] text-primary"><span className="h-1.5 w-1.5 rounded-full bg-primary motion-safe:animate-pulse" />LIVE</span>}
        </div>
        <Button onClick={() => running ? void stop() : start()} disabled={phase === "stopping" || (!running && (!props.available || !props.reference || !props.consent || uploading))} variant={running ? "outline" : "default"} className="mt-3 h-10 w-full font-mono text-[10px]">{running ? <Square className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}{running ? "STOP RECOGNITION" : camera.error ? "RETRY CAMERA" : "START RECOGNITION"}</Button>
        {!props.consent && <p className="mt-2 text-center text-[11px] leading-snug text-muted-foreground">Please accept the consent checkbox below to start.</p>}
        <p className="mt-3 text-center font-mono text-[9px] leading-relaxed text-muted-foreground">60s session · 2 frames/s · threshold ≥{props.threshold}% similarity</p>
        <p role={error || camera.error ? "alert" : "status"} aria-live="polite" className={`mt-3 min-h-8 break-words text-center font-mono text-[10px] [overflow-wrap:anywhere] ${error || camera.error ? "text-destructive" : matched ? "text-verification" : "text-muted-foreground"}`}>{camera.error || error || (phase === "scanning" ? result ? recognitionStatus(result, props.threshold) : "Scanning..." : "")}</p>
      </section>
      <section className="min-w-0 p-4" aria-labelledby="recognition-results-heading">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2"><h2 id="recognition-results-heading" className="font-mono text-xs font-semibold">RECOGNITION RESULTS</h2><span className="font-mono text-[9px] text-verification">{visibleMatches.length} IDENTIFIED</span></div>
        <div className="space-y-3" aria-label="Live recognition matches">
          {visibleMatches.map(match => <article key={match.id} className="rounded border border-verification/30 bg-verification/5 p-3">
            <div className="grid grid-cols-2 gap-2"><div><img src={match.reference.src} alt={`Enrolled reference for ${match.id}`} className="aspect-square w-full rounded object-cover" /><p className="mt-1 font-mono text-[8px] text-muted-foreground">ENROLLED</p></div><div><img src={match.captured.src} alt={`Live captured face for ${match.id}`} className="aspect-square w-full rounded object-cover" /><p className="mt-1 font-mono text-[8px] text-muted-foreground">LIVE CAPTURE</p></div></div>
            <p className="mt-3 break-all font-mono text-[10px] text-foreground">ID · {match.id}</p><div className="mt-2 flex flex-wrap items-center justify-between gap-2"><span className="flex items-center gap-1 font-mono text-[10px] text-verification"><Check className="h-3 w-3" />MATCH {match.score.toFixed(2)}%</span><span className="font-mono text-[8px] text-muted-foreground">{match.time}</span></div>
          </article>)}
          {!visibleMatches.length && <div className="flex min-h-48 flex-col items-center justify-center gap-3 text-center text-muted-foreground"><Camera className="h-7 w-7 opacity-50" /><p className="font-mono text-[10px]">{phase === "scanning" ? "NO MATCHES YET" : "AWAITING RECOGNITION"}</p></div>}
        </div>
      </section>
    </div>
    <div className="border-t border-border px-4 py-3">
      <div className="flex items-start gap-3"><Checkbox id="recognition-processing-consent" checked={props.consent} disabled={running} onCheckedChange={value => props.onConsent(value === true)} /><label htmlFor="recognition-processing-consent" className="text-[11px] leading-snug text-muted-foreground">I am authorized to use these photos and consent to processing by the configured provider on Hetzner. Webcam references are temporarily enrolled in the shared demo gallery; this is not tenant-isolated. Cleanup is requested after sessions; provider retention is not guaranteed. <Link to="/privacy" className="text-primary underline">Privacy notice</Link></label></div>
      <p className="mt-3 text-[10px] leading-relaxed text-muted-foreground">Photos stay in browser memory until you run analysis. Webcam recognition sends periodic frames; passive liveness captures five sequential frames. No illustrative biometric results are generated.</p>
    </div>
  </div>;
}
