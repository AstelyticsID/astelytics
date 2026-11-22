import { useEffect, useRef, useState, type ReactNode } from "react";
import { AlertTriangle, Camera, CheckCircle2, LoaderCircle, Play, RotateCcw, ScanFace, ShieldAlert, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { livenessConsensus, type Assessment } from "@/lib/viante";
import type { FaceImage, FaceResult } from "@/lib/face-sandbox";
import { livenessScorePercent, canCaptureLivenessFrame, captureLivenessSequence, PASSIVE_LIVENESS_FRAMES as FRAMES } from "@/lib/passive-liveness";
import { useFaceCamera } from "@/hooks/use-face-camera";

type Frame = NonNullable<FaceResult["livenessFrames"]>[number];
type LiveResponse = { success: true; result: { result: "likely_live" | "suspected_spoof"; live_score: number } } | { success: false; message: string };
type Props = {
  consent: boolean; available: boolean; consentControl: ReactNode;
  check: (args: { data: { image: string; consent: true } }) => Promise<LiveResponse>;
  onComplete: (result: FaceResult, image: FaceImage, elapsed: number) => void;
  onFailure: (elapsed: number) => void;
  onBusyChange: (busy: boolean) => void;
};

export function PassiveLivenessPanel({ consent, available, consentControl, check, onComplete, onFailure, onBusyChange }: Props) {
  const camera = useFaceCamera();
  const { start: startCamera, stop: releaseCamera } = camera;
  const run = useRef(0);
  const [busy, setBusy] = useState(false);
  const [count, setCount] = useState(0);
  const [verdict, setVerdict] = useState<{ assessment: Assessment; frames: Frame[]; snapshot: string } | null>(null);
  const [apiError, setApiError] = useState("");

  useEffect(() => {
    void startCamera();
    return () => { run.current++; };
  }, [startCamera]);
  useEffect(() => { onBusyChange(busy); }, [busy, onBusyChange]);
  function stopCamera() { run.current++; releaseCamera(); setBusy(false); }

  function grab(element: HTMLVideoElement): FaceImage {
    if (!canCaptureLivenessFrame(element)) throw new Error("Waiting for the webcam image. Please retry.");
    const canvas = document.createElement("canvas"); canvas.width = element.videoWidth; canvas.height = element.videoHeight;
    const context = canvas.getContext("2d"); if (!context) throw new Error("Camera capture is unavailable.");
    context.drawImage(element, 0, 0);
    return { src: canvas.toDataURL("image/jpeg", .9), name: "Live webcam frame", width: canvas.width, height: canvas.height };
  }

  async function start() {
    if (busy || !consent || !available) return;
    setBusy(true); setVerdict(null); setApiError(""); setCount(0);
    const epoch = ++run.current; const began = performance.now();
    try {
      if (!camera.stream.current) await startCamera();
      if (!camera.stream.current) throw new Error("Camera unavailable. Check the camera diagnostic and press Retry Camera.");
      let last: FaceImage | null = null;
      let completed = 0;
      const frames = await captureLivenessSequence<Frame>(async () => {
        const element = await camera.waitUntilReady(() => epoch === run.current);
        if (epoch !== run.current) throw new Error("Liveness check cancelled.");
        setCount(completed + 1);
        const image = grab(element); last = image;
        const response = await check({ data: { image: image.src, consent: true } });
        if (!response.success) throw new Error(response.message);
        completed++;
        return { result: response.result.result, liveScore: response.result.live_score };
      }, () => epoch === run.current, () => new Promise(resolve => setTimeout(resolve, 300)));
      if (epoch !== run.current || !last || !frames) return;
      const assessment = livenessConsensus(frames.map(frame => frame.result));
      setVerdict({ assessment, frames, snapshot: (last as FaceImage).src });
      onComplete({ assessment, livenessFrames: frames }, last, performance.now() - began);
      releaseCamera();
    } catch (failure) {
      if (epoch === run.current) { setApiError(failure instanceof Error ? failure.message : "Liveness check unavailable. Please retry."); onFailure(performance.now() - began); }
    } finally { if (epoch === run.current) setBusy(false); }
  }

  const badge = busy ? { text: `ANALYZING FRAME ${Math.max(count, 1)} OF ${FRAMES}`, tone: "text-warning" } : verdict ? { text: "CHECK COMPLETE", tone: verdict.assessment === "likely_live" ? "text-verification" : "text-destructive" } : camera.ready ? { text: "CAMERA READY", tone: "text-verification" } : { text: "CAMERA OFF", tone: "text-muted-foreground" };

  return <div className="p-5 sm:p-7">
    <div className="mb-4 grid gap-2 sm:grid-cols-2">
      <div className="flex items-center gap-2 rounded-md border border-border bg-secondary/15 px-3 py-2"><ScanFace className="h-4 w-4 shrink-0 text-verification" /><p className="text-[11px] leading-snug text-muted-foreground"><span className="font-semibold text-foreground">Real face:</span> center your face in the oval and start.</p></div>
      <div className="flex items-center gap-2 rounded-md border border-border bg-secondary/15 px-3 py-2"><Smartphone className="h-4 w-4 shrink-0 text-warning" /><p className="text-[11px] leading-snug text-muted-foreground"><span className="font-semibold text-foreground">Spoof attempt:</span> hold a phone photo or video in the oval.</p></div>
    </div>
    <div className="grid gap-5 lg:grid-cols-2">
      <section className="min-w-0">
        <div className="mb-3 flex h-6 items-center justify-between"><h2 className="font-mono text-xs font-semibold">PASSIVE LIVENESS</h2>{camera.state !== "off" ? <Button size="sm" variant="outline" onClick={stopCamera} className="h-7 font-mono text-[10px]">Stop Camera</Button> : <Button size="sm" variant="outline" onClick={() => void startCamera()} disabled={busy} className="h-7 font-mono text-[10px]"><Camera className="h-3 w-3" />{camera.error ? "Retry Camera" : "ENABLE CAMERA"}</Button>}</div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-md border border-border bg-secondary/30">
          <video ref={camera.videoRef} autoPlay playsInline muted aria-label="Live webcam preview" className="w-full h-full -scale-x-100 object-cover" />
          <div className="pointer-events-none absolute inset-0 grid place-items-center"><div className={`h-[72%] w-[44%] rounded-[50%] border-2 border-dashed ${busy ? "border-warning" : "border-primary/80"}`} /></div>
          {verdict && !busy && <div className="absolute inset-0"><img src={verdict.snapshot} alt="Last analyzed liveness frame" className="h-full w-full -scale-x-100 object-cover" /><div className="pointer-events-none absolute inset-0 grid place-items-center"><div className={`h-[72%] w-[44%] rounded-[50%] border-[3px] ${verdict.assessment === "likely_live" ? "border-verification shadow-[0_0_24px_4px_var(--color-verification)]" : "border-destructive shadow-[0_0_24px_4px_var(--color-destructive)]"}`} /></div><span role="status" className={`absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-3 py-1 font-mono text-[11px] font-semibold ${verdict.assessment === "likely_live" ? "bg-verification text-background" : "bg-destructive text-destructive-foreground"}`}>{verdict.assessment === "likely_live" ? "✓ Liveness Verified — Real Person" : verdict.assessment === "suspected_spoof" ? "✕ Spoof Detected" : "✕ Inconclusive — Try Again"}</span></div>}
          {!camera.ready && !(verdict && !busy) && <div className="absolute inset-0 grid place-items-center bg-background/70 p-6 text-center text-xs text-muted-foreground">{camera.state === "starting" ? <LoaderCircle className="h-6 w-6 animate-spin text-primary" /> : <p role={camera.error ? "alert" : "status"}>{camera.error || "Camera is off."}</p>}</div>}
        </div>
      </section>
      <section className="flex min-w-0 flex-col" aria-label="Liveness result">
        <div className="mb-3 flex min-h-6 flex-wrap items-center justify-between gap-2"><h2 className="font-mono text-xs font-semibold">LIVENESS RESULT</h2><span role="status" className={`font-mono text-[9px] ${badge.tone}`}>• {badge.text}</span></div>
        <div className="flex min-h-[160px] flex-col justify-center border-y border-border py-4" aria-live="polite">
          {apiError ? <div role="alert" className="flex gap-3 rounded-md border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive"><AlertTriangle className="h-5 w-5 shrink-0" /><div><p className="font-semibold">Liveness check failed</p><p className="mt-1 break-words font-mono text-xs">{apiError}</p><p className="mt-2 text-xs text-muted-foreground">No liveness result was generated. The camera preview stays active.</p></div></div>
          : busy ? <><p className="text-sm">Hold still and keep your face centered...</p><div role="progressbar" aria-label="Liveness frames" aria-valuemin={0} aria-valuemax={FRAMES} aria-valuenow={count} className="mt-4 grid grid-cols-5 gap-1.5">{Array.from({ length: FRAMES }, (_, i) => <span key={i} className={`h-2 rounded-sm ${i < count ? "bg-primary" : "bg-secondary"}`} />)}</div></>
          : verdict ? <div className={`rounded-md border p-4 ${verdict.assessment === "likely_live" ? "border-verification/60 bg-verification/10 text-verification" : verdict.assessment === "suspected_spoof" ? "border-destructive/60 bg-destructive/10 text-destructive" : "border-warning/60 bg-warning/10 text-warning"}`}><p className="flex items-center gap-2 text-lg font-semibold">{verdict.assessment === "likely_live" ? <CheckCircle2 className="h-5 w-5" /> : <ShieldAlert className="h-5 w-5" />}{verdict.assessment === "likely_live" ? "Liveness Passed" : verdict.assessment === "suspected_spoof" ? "Spoof Detected" : "Inconclusive"}</p><p className="mt-1 text-sm text-foreground">{verdict.assessment === "likely_live" ? "Real Person Confirmed" : verdict.assessment === "suspected_spoof" ? "Presentation attack suspected" : "Frames disagreed — please retry"}</p><dl className="mt-3 grid grid-cols-2 gap-2 font-mono text-xs"><div className="rounded-sm bg-background/60 p-2"><dt className="text-[10px] text-muted-foreground">FRAMES ANALYZED</dt><dd className="mt-1 text-foreground">{verdict.frames.length} / {FRAMES}</dd></div><div className="rounded-sm bg-background/60 p-2"><dt className="text-[10px] text-muted-foreground">LIVENESS SCORE (AVG)</dt><dd className="mt-1 text-foreground">{livenessScorePercent(verdict.frames.map(frame => frame.liveScore)).toFixed(1)}%</dd></div></dl></div>
          : <p className="text-sm text-muted-foreground">Press Start Liveness Check to capture five snapshots.</p>}
        </div>
        <div className="mt-3 rounded-md border border-border px-3 py-2"><div className="flex flex-wrap items-center gap-2 font-mono text-[10px]"><p className="font-sans text-[11px] font-semibold">Recommended:</p><span className="rounded-sm border border-primary/40 px-2 py-1 text-primary">Full HD 1080p recommended</span><span className="rounded-sm border border-primary/40 px-2 py-1 text-primary">Good lighting</span></div><p className="mt-1 text-[10px] leading-snug text-muted-foreground">Avoid motion blur and strong backlighting behind you. Passive photo liveness · at least four of five consistent frames required.</p></div>
        <Button onClick={() => void start()} disabled={busy || !consent || !available} className="mt-3 h-11 w-full font-mono text-xs">{busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : verdict || apiError ? <RotateCcw className="h-4 w-4" /> : <Play className="h-4 w-4" />}{busy ? "RUNNING CHECK…" : verdict || apiError ? "Run Again" : "Start Liveness Check"}</Button>
        {!consent && <p className="mt-2 text-center text-[11px] leading-snug text-muted-foreground">Please accept the consent checkbox below to start.</p>}
        <div className="mt-3 flex items-start gap-3">{consentControl}</div>
        {!available && <p className="mt-2 text-xs text-warning">The liveness service is not configured.</p>}
      </section>
    </div>
  </div>;
}
