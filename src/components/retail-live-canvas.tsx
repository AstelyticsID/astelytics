import { useEffect, useRef, useState } from "react";
import supermarket from "@/assets/supermarket_aisles.mp4.asset.json";
import { timerLabel } from "@/lib/retail-live";
import { boxAt, dwellAt, retailVideoHeat, retailVideoHud, retailVideoQueueZone, retailVideoTracks } from "@/lib/retail-video-scene";

// Real supermarket footage with a demonstration HUD driven by the video's own clock.
export function RetailLiveCanvas({view}: { epoch?: number; view?: "boxes" | "thermal" }) {
  const video = useRef<HTMLVideoElement>(null);
  const [clock, setClock] = useState({ t: 0, loops: 0 });
  useEffect(() => {
    let frame = 0, last = 0, loops = 0;
    const tick = () => {
      const t = video.current?.currentTime ?? 0;
      if (t + 1 < last) loops++;
      last = t;
      setClock({ t, loops });
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);
  const { t, loops } = clock;
  const hud = retailVideoHud(t, loops);
  const z = retailVideoQueueZone;
  return (
    <div className="@container h-full w-full">
      <div role="img" aria-label="Supermarket footage with demonstration shopper tracking and queue telemetry" className="relative aspect-video h-full w-full overflow-hidden bg-secondary" data-time={t.toFixed(2)} data-queue={hud.queue}>
        <video src={supermarket.url} autoPlay loop muted playsInline preload="auto" ref={video} className="absolute inset-0 h-full w-full object-cover" />
        {retailVideoHeat.map(h => (
          <span key={`${h.x}-${h.y}`} aria-hidden className="retail-glow absolute rounded-full" style={{ left: `${h.x - h.r / 2}%`, top: `${h.y - h.r / 2}%`, width: `${h.r}%`, height: `${h.r}%` }} />
        ))}
        <div aria-hidden className={`absolute rounded-sm border-2 border-dashed ${hud.alert ? "retail-queue-alert border-warning bg-warning/15" : "border-warning/60 bg-warning/5"}`} style={{ left: `${z.x}%`, top: `${z.y}%`, width: `${z.w}%`, height: `${z.h}%` }}>
          <span className="retail-hud absolute left-1 top-1 rounded-sm bg-background/85 px-1 text-warning">QUEUE · {hud.queue}</span>
        </div>
        {view !== "thermal" && retailVideoTracks.map((track, i) => {
          const box = boxAt(track, t);
          if (!box) return null;
          const [x, y, w, h] = box;
          const tone = i % 2 ? "border-primary text-primary" : "border-verification text-verification";
          return (
            <div key={track.id} data-track={track.id} className={`pointer-events-none absolute border-2 ${tone}`} style={{ left: `${x * 100}%`, top: `${y * 100}%`, width: `${w * 100}%`, height: `${h * 100}%` }}>
              <span className={`retail-hud absolute left-0 whitespace-nowrap ${i >= 2 ? "top-1 ml-1" : "bottom-full mb-1"} rounded-sm border border-current bg-background/85 px-1`}>
                <span className="block">{track.label} · {track.metadata}</span>
                <span className="hidden text-muted-foreground @min-[480px]:block">DWELL {timerLabel(dwellAt(track.dwellStart, t))}</span>
              </span>
            </div>
          );
        })}
        <div data-camera-badge className="retail-hud absolute left-2 top-2 rounded-sm bg-background/85 px-1.5 py-0.5 text-primary">CAM-03 · SUPERMARKET · DEMO OVERLAY</div>
        {view === "thermal" && <div className="pointer-events-none absolute inset-0"><span className="thermal-zone thermal-high left-[65%] top-[55%] h-[40%] w-[40%]"/><span className="thermal-zone thermal-medium left-[28%] top-[45%] h-[35%] w-[30%]"/></div>}
        <div data-recording-badge className="retail-hud absolute right-2 top-2 rounded-sm bg-background/85 px-1.5 py-0.5 text-destructive">● REC</div>
        <div className="retail-hud absolute bottom-2 left-2 rounded-sm bg-background/85 px-1.5 py-1 text-foreground tabular-nums">
          <span className="block">Visitors Today: {hud.visitors.toLocaleString("en-US")} · In Store: {hud.inStore}</span>
          <span className="hidden text-muted-foreground @min-[480px]:block">Avg Dwell: {hud.dwell} · Queue Wait: {hud.wait}</span>
        </div>
        {hud.alert && <div className="retail-hud retail-queue-alert absolute bottom-2 right-2 rounded-sm bg-warning px-1.5 py-1 font-semibold text-background">THRESHOLD ALERT: Open Register #2</div>}
      </div>
    </div>
  );
}
