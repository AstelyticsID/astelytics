import { useEffect, useRef, useState } from "react";
import { Camera, ImagePlus, LoaderCircle, RotateCcw, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { validateFaceUpload, type FaceImage } from "@/lib/face-sandbox";
import { FACE_SAMPLES, FACE_SCENES, type FaceSample } from "@/lib/face-samples";
import { useFaceCamera } from "@/hooks/use-face-camera";
import { canCaptureCameraFrame } from "@/lib/face-camera";

function readDataUrl(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("Image preview unavailable."));
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

async function decodeImage(src: string) {
  const decoded = new Image(); decoded.src = src; await decoded.decode();
  if (decoded.width * decoded.height > 40000000) throw new Error("Image dimensions are too large.");
  return decoded;
}
// Large crowd photos are downscaled so the upload stays well under server body limits.
function fitForUpload(decoded: HTMLImageElement, src: string, type: string) {
  const longest = Math.max(decoded.width, decoded.height);
  if (longest <= 1920 && type !== "image/webp") return { src, width: decoded.width, height: decoded.height };
  const scale = Math.min(1, 1920 / longest);
  const canvas = document.createElement("canvas"); canvas.width = Math.round(decoded.width * scale); canvas.height = Math.round(decoded.height * scale);
  const context = canvas.getContext("2d"); if (!context) throw new Error();
  context.drawImage(decoded, 0, 0, canvas.width, canvas.height);
  return { src: canvas.toDataURL("image/jpeg", .85), width: canvas.width, height: canvas.height };
}
export async function loadFaceSample(sample: FaceSample): Promise<FaceImage> {
  const response = await fetch(sample.url);
  if (!response.ok) throw new Error("Sample unavailable.");
  const blob = await response.blob();
  const invalid = validateFaceUpload({ size: blob.size, type: blob.type });
  if (invalid) throw new Error(invalid);
  const src = await readDataUrl(blob);
  const decoded = await decodeImage(src);
  return { ...fitForUpload(decoded, src, blob.type), name: sample.name, sampleId: sample.id };
}

export function FaceImageInput({ label, image, onChange, disabled = false, paired = false, scanning = false, scenes = false, hideSamples = false }: { label: string; image: FaceImage | null; onChange: (image: FaceImage | null) => void; disabled?: boolean; paired?: boolean; scanning?: boolean; scenes?: boolean; hideSamples?: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const camera = useFaceCamera();
  const [sampleLoading, setSampleLoading] = useState<string | null>(null);
  const sampleGeneration = useRef(0);
  function cancelSample() { sampleGeneration.current++; setSampleLoading(null); }
  function stopCamera() { camera.stop(); setCameraOpen(false); }
  useEffect(() => () => { sampleGeneration.current++; }, []);
  async function choose(file: File | undefined) {
    if (!file || disabled) return;
    cancelSample();
    const invalid = validateFaceUpload(file); if (invalid) { setError(invalid); return; }
    try {
      const src = await readDataUrl(file);
      const decoded = await decodeImage(src);
      const fitted = fitForUpload(decoded, src, file.type);
      onChange({ ...fitted, name: file.name }); setError("");
    } catch { setError("This image could not be opened. Choose another portrait."); }
  }
  async function chooseSample(sample: FaceSample) {
    if (disabled || sampleLoading) return;
    const request = ++sampleGeneration.current;
    setSampleLoading(sample.id); setError("");
    try {
      const loaded = await loadFaceSample(sample);
      if (request !== sampleGeneration.current) return;
      onChange({ ...loaded, name: `${sample.name} · ${scenes ? "sample scene" : "sample portrait"}` });
    } catch {
      if (request === sampleGeneration.current) setError("This sample portrait could not be loaded. Please retry.");
    } finally {
      if (request === sampleGeneration.current) setSampleLoading(null);
    }
  }
  const defaultScene = useRef(false);
  useEffect(() => { if (scenes && !image && !defaultScene.current && FACE_SCENES[0]) { defaultScene.current = true; void chooseSample(FACE_SCENES[0]); } }, [scenes]); // eslint-disable-line react-hooks/exhaustive-deps
  async function openCamera() {
    cancelSample(); setError(""); setCameraOpen(true); await camera.start();
  }
  function capture() {
    const current = camera.video.current; if (!current || !canCaptureCameraFrame(current)) return;
    const canvas = document.createElement("canvas"); canvas.width = current.videoWidth; canvas.height = current.videoHeight;
    try {
      const context = canvas.getContext("2d"); if (!context) throw new Error("Camera capture is unavailable.");
      context.drawImage(current, 0, 0); onChange({ src: canvas.toDataURL("image/jpeg", .9), name: "Webcam capture", width: canvas.width, height: canvas.height });
    } catch (failure) { setError(failure instanceof Error ? failure.message : "Camera capture failed. Please retry."); }
    finally { stopCamera(); }
  }
  return <div className="flex min-w-0 flex-col">
    <div className="mb-2 flex h-6 items-center justify-between"><h3 className="text-sm font-semibold">{label}</h3>{image && <Button size="icon" variant="ghost" disabled={disabled} title="Remove image" aria-label={`Remove ${label}`} onClick={() => { cancelSample(); onChange(null); }} className="h-6 w-6"><X className="h-3 w-3" /></Button>}</div>
    <input ref={input} type="file" aria-label={`Choose ${label}`} accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={disabled} onChange={event => { void choose(event.target.files?.[0]); event.target.value = ""; }} />
    <div onDragOver={event => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={event => { event.preventDefault(); setDragging(false); void choose(event.dataTransfer.files[0]); }} className={`flex flex-col items-center justify-center gap-1 relative overflow-hidden rounded-md border border-dashed p-2 ${paired ? "h-[190px]" : "h-[220px]"} ${dragging ? "border-primary bg-primary/10" : "border-border bg-secondary/15"}`}>
      {image ? <><div className="flex min-h-0 w-full flex-1 items-center justify-center"><img src={image.src} alt={image.name} className="h-full max-h-[190px] w-auto max-w-full rounded-lg object-contain" /></div><p className="w-full shrink-0 truncate text-center text-[10px] text-muted-foreground" title={image.name}>{image.name}</p></> : <><ImagePlus className="h-8 w-8 shrink-0 text-primary/60" /><p className="text-center text-sm text-muted-foreground">Drag & drop an image here</p><p className="font-mono text-[9px] text-muted-foreground">JPEG / PNG / WEBP · UP TO 10 MB</p></>}
      {scanning && image && <div aria-hidden="true" className="pointer-events-none absolute inset-0"><div className="face-scan-line absolute inset-x-0 -translate-y-1/2"><div className="h-8 bg-gradient-to-t from-cyan-400/30 to-transparent" /><div className="h-0.5 bg-cyan-400 shadow-[0_0_12px_2px] shadow-cyan-400/70" /><div className="h-8 bg-gradient-to-b from-cyan-400/30 to-transparent" /></div><span className="absolute right-2 top-2 animate-pulse rounded border border-cyan-400/60 bg-background/80 px-2 py-0.5 font-mono text-[9px] text-cyan-400">SCANNING FACES...</span></div>}
    </div>
    <div className="mt-2 grid h-9 grid-cols-2 gap-2"><Button variant="outline" size="sm" disabled={disabled} onClick={() => input.current?.click()} className="h-9 font-mono text-[10px]"><Upload className="h-3 w-3" />CHOOSE IMAGE</Button><Button variant="outline" size="sm" disabled={disabled} onClick={() => void openCamera()} className="h-9 font-mono text-[10px]"><Camera className="h-3 w-3" />USE WEBCAM</Button></div>
    {hideSamples ? null : scenes ? <><p className="mb-1.5 mt-2 font-mono text-[9px] text-muted-foreground">SAMPLE SCENES</p>
    <div className="grid w-full grid-cols-2 gap-3" aria-label={`Sample scenes for ${label}`}>{FACE_SCENES.map(sample => <button type="button" key={sample.id} disabled={disabled || sampleLoading !== null} title={sample.name} aria-label={`Use ${sample.name} sample scene`} aria-pressed={image?.sampleId === sample.id} aria-busy={sampleLoading === sample.id} className={`relative aspect-video w-full overflow-hidden rounded-lg border bg-secondary/20 transition-transform motion-safe:hover:scale-[1.02] disabled:opacity-60 ${image?.sampleId === sample.id ? "border-cyan-400 ring-2 ring-cyan-400" : "border-border hover:border-primary/70"}`} onClick={() => void chooseSample(sample)}><img src={sample.url} alt="" loading="lazy" className="h-full w-full object-cover" /><span className="absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-background/90 to-transparent px-2 pb-1 pt-4 text-left font-mono text-[9px] text-foreground">{sample.name}</span>{sampleLoading === sample.id && <span className="absolute inset-0 grid place-items-center bg-background/70"><LoaderCircle className="h-4 w-4 animate-spin text-primary" /></span>}</button>)}</div></> : <><p className="mb-1.5 mt-2 font-mono text-[9px] text-muted-foreground">SAMPLE PORTRAITS</p>
    <div className={`grid w-full min-w-0 grid-cols-5 py-0.5 ${paired ? "gap-2" : "gap-2.5"}`} aria-label={`Sample portraits for ${label}`}>{FACE_SAMPLES.slice(0,5).map(sample => <Button type="button" variant="ghost" key={sample.id} disabled={disabled || sampleLoading !== null} title={sample.name} aria-label={`Use ${sample.name} sample for ${label}`} aria-pressed={image?.sampleId === sample.id} aria-busy={sampleLoading === sample.id} className={`relative aspect-square h-auto w-full min-w-0 overflow-hidden rounded-lg border bg-secondary/20 p-0 transition-transform motion-safe:hover:scale-105 hover:border-primary/70 disabled:opacity-60 ${image?.sampleId === sample.id ? "border-primary ring-2 ring-primary" : "border-border"}`} onClick={() => void chooseSample(sample)}><img src={sample.url} alt="" loading="lazy" className="h-full w-full object-cover" />{sampleLoading === sample.id && <span className="absolute inset-0 grid place-items-center bg-background/70"><LoaderCircle className="h-4 w-4 animate-spin text-primary" /></span>}</Button>)}</div></>}
    {error && <p role="alert" className="mt-3 text-xs text-destructive">{error}</p>}
    <Dialog open={cameraOpen} onOpenChange={value => { if (!value) stopCamera(); }}><DialogContent><DialogHeader><DialogTitle>Capture a portrait</DialogTitle><DialogDescription>Camera capture · No recording is stored</DialogDescription></DialogHeader><div className="relative aspect-video overflow-hidden rounded-md bg-secondary"><video ref={camera.videoRef} autoPlay muted playsInline aria-label={`${label} webcam preview`} className="w-full h-full object-cover" />{!camera.ready && <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-background/80 p-4 text-center">{camera.error ? <><p role="alert" className="text-sm text-destructive">{camera.error}</p><Button variant="outline" onClick={() => void camera.start()}><RotateCcw className="h-4 w-4" />Retry Camera</Button></> : <><LoaderCircle className="h-6 w-6 animate-spin text-primary" /><p role="status" className="text-xs text-muted-foreground">Starting camera…</p></>}</div>}</div><Button onClick={capture} disabled={!camera.ready}><Camera />Capture Photo</Button><Button variant="outline" onClick={stopCamera}>Stop Camera</Button></DialogContent></Dialog>
  </div>;
}
