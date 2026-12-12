import { useEffect, useState } from "react";
import { CheckCircle2, RotateCcw, ScanFace, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import portrait from "@/assets/kyc-selfie.jpg";
import blinkPortrait from "@/assets/kyc-selfie-blink.jpg";
import turnPortrait from "@/assets/kyc-selfie-turn.jpg";
import { kycState, VERIFIED_AT } from "@/lib/kyc-timeline";

const checks = [
  { title: "Active liveness prompts", result: "PASSED · Blink / head turn" },
  { title: "Passive Liveness", result: "PASSED · 99.8%" },
  { title: "Deepfake Detection", result: "PASSED · GENUINE / NO SPOOF" },
  { title: "Biometric Face Match", result: "PASSED · 99.4%" },
];
const landmarks = [
  [29, 37],
  [34, 35],
  [39, 37],
  [34, 39],
  [58, 37],
  [63, 35],
  [68, 37],
  [63, 39],
  [48, 40],
  [45, 46],
  [51, 46],
  [42, 51],
  [48, 52],
  [54, 51],
  [39, 56],
  [48, 60],
  [57, 56],
  [24, 40],
  [26, 49],
  [31, 58],
  [39, 65],
  [48, 68],
  [57, 65],
  [65, 58],
  [70, 49],
  [72, 40],
  [33, 31],
  [40, 30],
  [56, 30],
  [64, 31],
];
const mesh = [
  [0, 1, 2, 3, 0],
  [4, 5, 6, 7, 4],
  [0, 17, 18, 19, 20, 21, 22, 23, 24, 25, 6],
  [2, 8, 4],
  [3, 9, 10, 7],
  [9, 11, 12, 13, 10, 9],
  [11, 14, 15, 16, 13],
  [14, 20, 21, 22, 16],
  [26, 27, 8, 28, 29],
  [18, 9, 14],
  [24, 10, 16],
];

export function KycShowcase({ compact = false }: { compact?: boolean }) {
  const [elapsed, setElapsed] = useState(0);
  const [run, setRun] = useState(0);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let cancelled = false;
    Promise.all(
      [portrait, blinkPortrait, turnPortrait].map(
        (src) =>
          new Promise<void>((resolve) => {
            const image = new Image();
            image.onload = () => resolve();
            image.onerror = () => resolve();
            image.src = src;
          }),
      ),
    ).then(() => {
      if (!cancelled) setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);
  useEffect(() => {
    if (!ready) return;
    const start = performance.now();
    const timer = setInterval(() => setElapsed(Math.min(performance.now() - start, VERIFIED_AT)), 40);
    return () => clearInterval(timer);
  }, [run, ready]);
  const { blink, turning, actionsComplete, verified } = kycState(elapsed);
  const prompt = !ready
    ? "Opening secure camera…"
    : blink
      ? "Please blink"
      : turning
        ? "Turn your head"
        : verified
          ? "Verification passed"
          : actionsComplete
            ? "Verifying identity…"
            : elapsed < 1500
              ? "Look into the camera"
              : "Keep looking into the camera";
  return (
    <div
      className={`kyc-showcase rounded-lg border border-border bg-secondary ${compact ? "kyc-compact @container relative aspect-video overflow-hidden p-2" : "p-4 sm:p-5"}`}
      aria-label="Banking eKYC verification demonstration"
    >
      <div className="flex items-center justify-between gap-2">
        <p className="flex items-center gap-2 font-mono text-[10px] text-primary">
          <ScanFace className="h-4 w-4" /> MOBILE eKYC
        </p>
        <span className="font-mono text-[9px] text-muted-foreground">DEMONSTRATION</span>
      </div>
      <div
        className={`grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] items-center gap-4 ${compact ? "kyc-compact-content" : "mt-4"}`}
      >
        <div>
          <div
            key={run}
            className={`kyc-portrait relative overflow-hidden rounded-lg ${blink ? "kyc-blink" : ""} ${turning ? "kyc-turn" : ""}`}
            data-phase={blink ? "blink" : turning ? "turn" : verified ? "passed" : "pending"}
          >
            <img
              src={portrait}
              width={1024}
              height={1536}
              loading="lazy"
              alt="Woman looking directly into a smartphone front camera"
              className="h-full w-full object-cover"
            />
            <img
              src={blinkPortrait}
              alt=""
              aria-hidden="true"
              className="kyc-blink-frame absolute inset-0 h-full w-full object-cover"
            />
            <img
              src={turnPortrait}
              alt=""
              aria-hidden="true"
              className="kyc-turn-frame absolute inset-0 h-full w-full object-cover"
            />
            <div className={`kyc-oval ${verified ? "is-verified" : ""}`} />
            <svg
              className={`kyc-mesh absolute inset-0 h-full w-full ${verified ? "is-verified" : ""}`}
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              {mesh.map((line, i) => (
                <polyline
                  key={i}
                  className={i < 2 ? "kyc-eye" : ""}
                  points={line.map((n) => landmarks[n]?.join(",")).join(" ")}
                />
              ))}
              {landmarks.map(([x, y], i) => (
                <circle key={i} className={i < 8 ? "kyc-eye" : ""} cx={x} cy={y} r="0.6" />
              ))}
            </svg>
            {!verified && <div className="kyc-laser" />}
            <div
              className="absolute inset-x-0 bottom-0 bg-background/85 px-2 py-2 text-center font-mono text-[9px] text-foreground"
              aria-live="polite"
            >
              {prompt}
            </div>
          </div>
          <p className="mt-2 text-center font-mono text-[9px] text-muted-foreground">SECURE FRONT CAMERA</p>
        </div>
        <div className="min-w-0 space-y-3">
          {checks.map((check) => {
            const complete = verified;
            return (
              <div
                key={check.title}
                className={`flex items-start gap-2 border-b border-border pb-3 ${complete ? "text-verification" : "text-muted-foreground"}`}
              >
                {complete ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                ) : (
                  <span className="mt-0.5 h-4 w-4 shrink-0 rounded-full border border-current" />
                )}
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold">{check.title}</p>
                  <p className="mt-1 break-words font-mono text-[9px] leading-relaxed">
                    {complete ? check.result : "PENDING"}
                  </p>
                </div>
              </div>
            );
          })}
          <div
            className={`flex min-h-10 items-center justify-center gap-1.5 rounded-md px-2 py-2 text-center font-mono text-[10px] font-bold ${verified ? "bg-verification text-verification-foreground" : "bg-background/60 text-muted-foreground"}`}
            role="status"
          >
            <ShieldCheck className="h-4 w-4 shrink-0" />
            {verified ? "VERIFICATION PASSED" : "VERIFICATION IN PROGRESS"}
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="w-full text-xs"
            onClick={() => {
              setElapsed(0);
              setRun((x) => x + 1);
            }}
          >
            <RotateCcw />
            Replay
          </Button>
        </div>
      </div>
    </div>
  );
}
