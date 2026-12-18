import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { QRCodeSVG } from "qrcode.react";
import { ArrowRight, Download, LoaderCircle, Play, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FaceAnalyticsDashboard } from "@/components/face-analytics-dashboard";
import { FaceSearchWorkspace } from "@/components/face-search-workspace";
import { FaceRecognitionWorkspace } from "@/components/face-recognition-workspace";
import { FACE_GALLERY_SAMPLES, type GallerySource } from "@/lib/face-gallery";
import { FaceImageInput, loadFaceSample } from "@/components/face-image-input";
import { FACE_VERIFICATION_SCENARIOS, type FaceVerificationScenario } from "@/lib/face-samples";
import { FaceResultPanel } from "@/components/face-result";
import { FACE_MODULES, type FaceModule, type FaceImage, type InferenceModule } from "@/lib/face-sandbox";
import { createFaceRequest, runFaceRecognition, type FaceRun } from "@/services/faceRecognitionApi";
import { faceApiStatus, forwardFaceRequest, checkFaceLiveness } from "@/services/faceRecognitionApi.functions";
import { Checkbox } from "@/components/ui/checkbox";
import { PassiveLivenessPanel } from "@/components/face-liveness-panel";
import type { FaceResult } from "@/lib/face-sandbox";
import {
  MOBILE_APK_PATH,
  MOBILE_APK_URL,
  TELEGRAM_BOT_HANDLE,
  TELEGRAM_BOT_URL,
} from "@/lib/mobile-release";
import { AstelyticsIdMockup } from "@/components/astelytics-id-mockup";

const tabSlug = (module: FaceModule) => module.toLowerCase().replace(/\s+/g, "-");
type RequestLog = { module: InferenceModule; latency: number; time: string; mode: string; ok: boolean };

export function FacePlayground({ onTabChange }: { onTabChange?: (tab: FaceModule) => void } = {}) {
  const [tab, setTab] = useState<FaceModule>("FACE DETECTION");
  const [gallerySources, setGallerySources] = useState<GallerySource[]>([...FACE_GALLERY_SAMPLES]);
  const [images, setImages] = useState<[FaceImage | null, FaceImage | null]>([null, null]);
  const [threshold, setThreshold] = useState(90);
  const [landmarks] = useState<5 | 68>(5);
  const [consent, setConsent] = useState(false);
  const [livenessConfigured, setLivenessConfigured] = useState(false);
  const [recognitionReference, setRecognitionReference] = useState<FaceImage | null>(null);
  const recognitionCleanupGate = useRef<Promise<void> | null>(null);
  const generation = useRef(0);
  const [run, setRun] = useState<FaceRun | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [logs, setLogs] = useState<RequestLog[]>([]);
  const [scenarioLoading, setScenarioLoading] = useState<string | null>(null);
  const scenarioDefaulted = useRef(false);
  const status = useServerFn(faceApiStatus);
  const forward = useServerFn(forwardFaceRequest);
  const liveFrame = useServerFn(checkFaceLiveness);

  useEffect(() => {
    let active = true;
    status()
      .then((value) => {
        if (active) {
          setConfigured(value.configured);
          setLivenessConfigured(value.livenessConfigured);
        }
      })
      .catch(() => {
        if (active) setConfigured(false);
      });
    return () => {
      active = false;
    };
  }, [status]);

  function changeTab(value: FaceModule) {
    if (tab === "FACE RECOGNITION" && value === tab) return;
    generation.current++;
    if (tab === "FACE RECOGNITION") setBusy(false);
    setTab(value);
    onTabChange?.(value);
    if (value === "FACE VERIFICATION" || value === "FACE RECOGNITION" || value === "FACE SEARCH") {
      setThreshold(90);
    }
    setRun(null);
    setError("");
    if (value === "FACE VERIFICATION") {
      setImages([null, null]);
      scenarioDefaulted.current = false;
    }
  }

  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get("tab");
    const match = FACE_MODULES.find((module) => tabSlug(module) === slug);
    if (match && match !== "FACE DETECTION") changeTab(match);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const url = new URL(window.location.href);
    if (tab === "FACE DETECTION") url.searchParams.delete("tab");
    else url.searchParams.set("tab", tabSlug(tab));
    if (url.href !== window.location.href) {
      window.history.replaceState(window.history.state, "", url.href);
    }
  }, [tab]);

  function changeImage(index: 0 | 1, image: FaceImage | null) {
    setImages((previous) => (index === 0 ? [image, previous[1]] : [previous[0], image]));
    setRun(null);
    setError("");
  }

  async function chooseScenario(scenario: FaceVerificationScenario) {
    if (busy || scenarioLoading) return;
    setScenarioLoading(scenario.id);
    setError("");
    setRun(null);
    try {
      const [reference, probe] = await Promise.all([
        loadFaceSample(scenario.reference),
        loadFaceSample(scenario.probe),
      ]);
      setImages([
        { ...reference, name: `${scenario.reference.name} · sample scenario` },
        { ...probe, name: `${scenario.probe.name} · sample scenario` },
      ]);
    } catch {
      setError("This sample scenario could not be loaded. Please retry.");
    } finally {
      setScenarioLoading(null);
    }
  }

  useEffect(() => {
    if (tab !== "FACE VERIFICATION" || scenarioDefaulted.current || images[0] || images[1] || scenarioLoading) {
      return;
    }
    const scenario = FACE_VERIFICATION_SCENARIOS[0];
    if (!scenario) return;
    scenarioDefaulted.current = true;
    void chooseScenario(scenario);
  }, [tab, images, scenarioLoading]); // eslint-disable-line react-hooks/exhaustive-deps

  function unwrap<T>(response: { success: true; result: T } | { success: false; message: string }): T {
    if (!response.success) throw new Error(response.message);
    return response.result;
  }

  const available = tab === "LIVENESS DETECTION" ? livenessConfigured : configured === true;
  const paired = tab === "FACE VERIFICATION";

  function recordRun(module: InferenceModule, result: FaceResult, selected: FaceImage[], elapsed: number) {
    setRun({
      result,
      request: createFaceRequest(module, selected, threshold, landmarks, consent),
      mode: "external",
      latency: Math.round(elapsed),
    });
    setLogs((previous) =>
      [
        {
          module,
          latency: Math.round(elapsed),
          time: new Date().toLocaleTimeString(),
          mode: "external",
          ok: true,
        },
        ...previous,
      ].slice(0, 100),
    );
  }

  async function analyze() {
    if (busy || tab === "FACE RECOGNITION" || tab === "DASHBOARD" || tab === "MOBILE DEMO" || !available) {
      return;
    }
    if (!consent) {
      setError("Please accept the biometric processing disclosure first.");
      return;
    }
    const selected = (paired ? images : [images[0]]).filter((image): image is FaceImage => image !== null);
    if (tab !== "LIVENESS DETECTION" && selected.length !== (paired ? 2 : 1)) {
      setError("Choose the required portrait images first.");
      return;
    }
    setBusy(true);
    setRun(null);
    setError("");
    const start = performance.now();
    const epoch = ++generation.current;
    const module = tab;
    try {
      const request = createFaceRequest(module, selected, threshold, landmarks, consent);
      const output = await runFaceRecognition({
        request,
        configured: available,
        external: async (data) => unwrap(await forward({ data })),
      });
      if (epoch === generation.current) recordRun(module, output.result, selected, output.latency);
    } catch (failure) {
      if (epoch !== generation.current) return;
      setError(failure instanceof Error ? failure.message : "Analysis unavailable. Please retry.");
      setLogs((previous) =>
        [
          {
            module,
            latency: Math.round(performance.now() - start),
            time: new Date().toLocaleTimeString(),
            mode: "external",
            ok: false,
          },
          ...previous,
        ].slice(0, 100),
      );
    } finally {
      setBusy(false);
    }
  }

  const successful = logs.filter((log) => log.ok);
  const average = successful.length
    ? Math.round(successful.reduce((sum, log) => sum + log.latency, 0) / successful.length)
    : 0;

  return (
    <div className="overflow-hidden rounded-md border border-border bg-background" aria-label="Face recognition playground">
      <div className="flex items-center justify-between gap-4 border-b border-border bg-secondary/20 px-5 py-3 font-mono text-[9px]">
        <span className="text-muted-foreground">ASTELYTICS / BIOMETRIC PLAYGROUND</span>
        <span className={tab === "MOBILE DEMO" || configured ? "text-verification" : "text-warning"}>
          {tab === "MOBILE DEMO"
            ? "NATIVE ANDROID · READY"
            : configured === null
              ? "CHECKING ENGINE…"
              : available
                ? tab === "LIVENESS DETECTION"
                  ? "LIVENESS API · AUTH REQUIRED"
                  : "ASTELYTICS ENGINE · LIVE READY"
                : "SERVICE NOT CONFIGURED"}
        </span>
      </div>

      <div role="tablist" aria-label="Face recognition modules" className="flex overflow-x-auto border-b border-border">
        {FACE_MODULES.map((module) => (
          <Button
            key={module}
            variant="ghost"
            role="tab"
            id={`face-tab-${FACE_MODULES.indexOf(module)}`}
            aria-controls="face-tab-panel"
            aria-selected={tab === module}
            disabled={busy && tab !== "FACE RECOGNITION"}
            onClick={() => changeTab(module)}
            className={`h-12 shrink-0 rounded-none border-b-2 px-4 font-mono text-[10px] ${
              tab === module
                ? "border-primary bg-primary/10 text-primary hover:bg-primary/10 hover:text-primary"
                : "border-transparent bg-transparent text-muted-foreground hover:bg-transparent hover:text-foreground"
            }`}
          >
            {module}
          </Button>
        ))}
      </div>

      <div id="face-tab-panel" role="tabpanel" aria-labelledby={`face-tab-${FACE_MODULES.indexOf(tab)}`}>
        {tab === "DASHBOARD" ? (
          <FaceAnalyticsDashboard checks={logs.length} latency={average} />
        ) : tab === "MOBILE DEMO" ? (
          <div className="mx-auto grid max-w-5xl gap-8 p-6 sm:p-10 lg:grid-cols-[200px_minmax(0,1fr)_auto] lg:items-center lg:gap-10">
            <AstelyticsIdMockup />

            <div className="min-w-0">
              <p className="font-mono text-[10px] tracking-wider text-primary">
                NATIVE ANDROID · ON-DEVICE BIOMETRICS
              </p>
              <h2 className="mt-2.5 text-2xl font-bold">Astelytics ID</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Explore face detection, 1:1 verification, 1:N recognition, passive &amp; active liveness, and facial
                attributes directly in the native Android app.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <Button asChild className="h-auto max-w-full whitespace-normal py-3 text-xs font-semibold shadow-glow">
                  <a href={MOBILE_APK_PATH} download="Astelytics-ID.apk" target="_blank" rel="noopener noreferrer">
                    <Download className="h-4 w-4" />
                    Download APK for Android
                  </a>
                </Button>
                <Button asChild variant="outline" className="h-auto whitespace-normal py-3 text-xs">
                  <Link to="/mobile-sdk-demo">
                    View full scenarios
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>

              <div className="mt-5">
                <a
                  href={TELEGRAM_BOT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-500/10 px-3.5 py-1.5 text-xs font-medium text-sky-400 transition-colors hover:bg-sky-500/20"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>No Android? Try {TELEGRAM_BOT_HANDLE} on iOS / PC</span>
                </a>
              </div>
            </div>

            {/* Larger QR code card with animated scan line */}
            <div className="flex flex-col items-center justify-center rounded-2xl border border-primary/30 bg-secondary/10 p-5 shadow-[0_0_40px_-20px_var(--primary)]">
              <div className="relative overflow-hidden rounded-xl bg-white p-3.5">
                <QRCodeSVG
                  value={MOBILE_APK_URL}
                  size={176}
                  level="M"
                  bgColor="#ffffff"
                  fgColor="#000000"
                  marginSize={1}
                  title="Astelytics ID APK QR Code"
                />
                <span
                  className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-primary shadow-[0_0_12px_var(--primary)] animate-[sdk-qr_2.4s_ease-in-out_infinite]"
                  aria-hidden="true"
                />
              </div>
              <p className="mt-3 text-center font-mono text-[10px] tracking-wider text-primary">
                SCAN · ANDROID APK
              </p>
            </div>
          </div>
        ) : tab === "LIVENESS DETECTION" ? (
          <PassiveLivenessPanel
            consent={consent}
            available={livenessConfigured}
            check={liveFrame}
            onBusyChange={setBusy}
            onComplete={(result, image, elapsed) => recordRun("LIVENESS DETECTION", result, [image], elapsed)}
            onFailure={(elapsed) =>
              setLogs((previous) =>
                [
                  {
                    module: "LIVENESS DETECTION" as const,
                    latency: Math.round(elapsed),
                    time: new Date().toLocaleTimeString(),
                    mode: "external",
                    ok: false,
                  },
                  ...previous,
                ].slice(0, 100),
              )
            }
            consentControl={
              <>
                <Checkbox
                  id="liveness-processing-consent"
                  checked={consent}
                  disabled={busy}
                  onCheckedChange={(value) => setConsent(value === true)}
                />
                <label htmlFor="liveness-processing-consent" className="text-xs leading-relaxed text-muted-foreground">
                  I am authorized to use this face and consent to sending five webcam snapshots to the configured
                  liveness provider for processing. Provider retention is not guaranteed.{" "}
                  <Link to="/privacy" className="text-primary underline">
                    Privacy notice
                  </Link>
                </label>
              </>
            }
          />
        ) : tab === "FACE RECOGNITION" ? (
          <FaceRecognitionWorkspace
            cleanupGate={recognitionCleanupGate}
            available={available}
            reference={recognitionReference}
            onReference={setRecognitionReference}
            threshold={threshold}
            onThreshold={setThreshold}
            consent={consent}
            onConsent={setConsent}
            onBusy={setBusy}
            onComplete={(result, image, elapsed) => recordRun("FACE RECOGNITION", result, [image], elapsed)}
          />
        ) : tab === "FACE SEARCH" ? (
          <FaceSearchWorkspace
            available={available}
            consent={consent}
            onConsent={setConsent}
            threshold={threshold}
            onThreshold={setThreshold}
            sources={gallerySources}
            onSources={setGallerySources}
            onBusy={setBusy}
            onComplete={(result, query, elapsed) => recordRun("FACE SEARCH", result, [query], elapsed)}
          />
        ) : (
          <div className="grid min-w-0 lg:grid-cols-2">
            <section className="relative min-w-0 p-4">
              <div className="pointer-events-none absolute inset-0 grid-bg opacity-40" />
              <div className="relative">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="font-mono text-xs font-semibold">INPUT</h2>
                  <span className="font-mono text-[9px] text-muted-foreground">
                    {paired ? "REFERENCE + PROBE" : "PORTRAIT / CAMERA"}
                  </span>
                </div>

                <div key={tab} className={paired ? "grid gap-5 sm:grid-cols-2" : ""}>
                  <FaceImageInput
                    label={paired ? "Reference Photo" : "Portrait Photo"}
                    image={images[0]}
                    onChange={(image) => changeImage(0, image)}
                    disabled={busy}
                    paired={paired}
                    scanning={busy}
                    scenes={tab === "FACE DETECTION"}
                    hideSamples={tab === "FACE VERIFICATION"}
                  />
                  {paired && (
                    <FaceImageInput
                      label="Probe Photo"
                      image={images[1]}
                      onChange={(image) => changeImage(1, image)}
                      disabled={busy}
                      paired
                      scanning={busy}
                      hideSamples={tab === "FACE VERIFICATION"}
                    />
                  )}
                </div>

                {tab === "FACE VERIFICATION" && (
                  <>
                    <p className="mb-1.5 mt-3 font-mono text-[9px] text-muted-foreground">SAMPLE SCENARIOS</p>
                    <div className="grid grid-cols-3 gap-3" aria-label="Sample verification scenarios">
                      {FACE_VERIFICATION_SCENARIOS.map((scenario) => {
                        const active =
                          images[0]?.sampleId === scenario.reference.id && images[1]?.sampleId === scenario.probe.id;
                        return (
                          <button
                            type="button"
                            key={scenario.id}
                            disabled={busy || scenarioLoading !== null}
                            aria-pressed={active}
                            aria-busy={scenarioLoading === scenario.id}
                            aria-label={`Use ${scenario.name} sample scenario`}
                            className={`relative overflow-hidden rounded-lg border bg-secondary/20 p-2 text-left transition-transform motion-safe:hover:scale-[1.02] disabled:opacity-60 ${
                              active ? "border-cyan-400 ring-2 ring-cyan-400" : "border-border hover:border-primary/70"
                            }`}
                            onClick={() => void chooseScenario(scenario)}
                          >
                            <span className="grid grid-cols-2 gap-1.5">
                              <img
                                src={scenario.reference.url}
                                alt=""
                                loading="lazy"
                                className="aspect-square w-full rounded object-cover"
                              />
                              <img
                                src={scenario.probe.url}
                                alt=""
                                loading="lazy"
                                className="aspect-square w-full rounded object-cover"
                              />
                            </span>
                            <span className="mt-1.5 block truncate font-mono text-[9px] text-foreground" title={scenario.name}>
                              {scenario.name}
                            </span>
                            {scenarioLoading === scenario.id && (
                              <span className="absolute inset-0 grid place-items-center bg-background/70">
                                <LoaderCircle className="h-4 w-4 animate-spin text-primary" />
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}

                {tab === "FACE VERIFICATION" && (
                  <label className="mt-3 block text-xs text-muted-foreground">
                    Similarity threshold <span className="float-right font-mono text-primary">{threshold}%</span>
                    <input
                      aria-label="Similarity threshold"
                      aria-valuetext={`${threshold}%`}
                      type="range"
                      min={0}
                      max={100}
                      step={1}
                      value={threshold}
                      onChange={(event) => setThreshold(Number(event.target.value))}
                      className="mt-3 w-full accent-primary"
                    />
                  </label>
                )}

                <Button
                  onClick={() => void analyze()}
                  disabled={busy || !available || !consent || !images[0] || (paired && !images[1])}
                  className="mt-1 h-11 w-full font-mono text-xs"
                >
                  {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
                  {busy ? "RUNNING CHECK…" : "RUN ANALYSIS"}
                </Button>

                {!consent && (
                  <p className="mt-2 text-center text-[11px] leading-snug text-muted-foreground">
                    Please accept the consent checkbox below to start.
                  </p>
                )}
                {error && (
                  <p role="alert" className="mt-3 text-xs text-destructive">
                    {error}
                  </p>
                )}

                <div className="mt-3 flex items-start gap-3">
                  <Checkbox
                    id="face-processing-consent"
                    checked={consent}
                    disabled={busy}
                    onCheckedChange={(value) => setConsent(value === true)}
                  />
                  <label htmlFor="face-processing-consent" className="text-[11px] leading-snug text-muted-foreground">
                    I am authorized to use these photos and consent to processing by the configured provider on Hetzner.
                    Search and webcam references are temporarily enrolled in the shared demo gallery; this is not
                    tenant-isolated. Cleanup is requested after checks or sessions; provider retention is not
                    guaranteed.{" "}
                    <Link to="/privacy" className="text-primary underline">
                      Privacy notice
                    </Link>
                  </label>
                </div>

                <p className="mt-4 text-[10px] leading-relaxed text-muted-foreground">
                  Photos stay in browser memory until you run analysis. Webcam recognition sends periodic frames;
                  passive liveness captures five sequential frames. No illustrative biometric results are generated.
                </p>
              </div>
            </section>
            <FaceResultPanel
              module={tab}
              run={run}
              images={(paired ? images : [images[0]]).filter((image): image is FaceImage => image !== null)}
              threshold={threshold}
              busy={busy}
            />
          </div>
        )}
      </div>
    </div>
  );
}