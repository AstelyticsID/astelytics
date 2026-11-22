import { useEffect, useState } from "react";
import storePhoto from "@/assets/retail-store-interior.jpg.asset.json";
import {
  STORE_REVIEW_END,
  boxAt,
  entranceFlash,
  footfall,
  footfallTotal,
  inStoreCount,
  peakHour,
  storeCountingLine,
  storeHeat,
  storeQueue,
  storeQueueZone,
  storeTracks,
} from "@/lib/store-scene";

// Single elapsed-time clock shared by tags, counters and the entrance flash.
function useStoreClock() {
  const [time, setTime] = useState(0);
  useEffect(() => {
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      setTime(((now - start) / 1000) % STORE_REVIEW_END);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);
  return time;
}

export function StoreShowcase({ compact = false }: { compact?: boolean }) {
  const time = useStoreClock();
  const flash = entranceFlash(time);
  const active = storeTracks.flatMap(track => {
    const box = boxAt(track, time);
    return box ? [{ ...track, box }] : [];
  });

  return (
    <div className="@container">
      <div
        role="group"
        aria-label="Store floor analytics demonstration"
        className="tracked-showcase relative aspect-video overflow-hidden rounded-lg bg-secondary"
      >
        <img src={storePhoto.url} alt="" className="absolute inset-0 h-full w-full object-cover" />

        <div className="retail-thermal absolute inset-0" aria-hidden="true">
          {storeHeat.map(blob => (
            <span
              key={`${blob.x}-${blob.y}`}
              className={`heat-blob ${blob.kind}`}
              style={{ left: `${blob.x}%`, top: `${blob.y}%`, width: `${blob.w}%`, height: `${blob.h}%`, animationDelay: `${blob.delay}s` }}
            />
          ))}
        </div>

        <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <polygon points={storeQueueZone.map(point => point.join(",")).join(" ")} className="queue-zone" vectorEffect="non-scaling-stroke" />
          <line
            x1={storeCountingLine.x1}
            y1={storeCountingLine.y1}
            x2={storeCountingLine.x2}
            y2={storeCountingLine.y2}
            className={`counting-line${flash ? " is-flashing" : ""}`}
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        {active.map(track => {
          const [x, y, w, h] = track.box;
          return (
            <div
              key={track.id}
              data-track={track.id}
              className="pointer-events-none absolute border border-verification"
              style={{ left: `${x * 100}%`, top: `${y * 100}%`, width: `${w * 100}%`, height: `${h * 100}%` }}
            >
              <span
                data-hud={track.id}
                className={`retail-hud tracking-label absolute bottom-full hidden rounded-sm border border-verification/60 bg-background/85 text-verification @min-[560px]:block ${
                  track.anchor === "right" ? "right-0 text-right" : "left-0"
                }`}
                style={{ bottom: `calc(100% + ${track.lift ?? 0}px)` }}
              >
                <span className="block">{track.label}</span>
                <span className="hidden @min-[720px]:block">
                  {track.metadata} · {track.confidence}
                </span>
              </span>
            </div>
          );
        })}

        <div data-hud="in-store" className={`retail-hud retail-chip absolute left-2 top-2 ${flash ? "is-flashing" : ""}`}>
          IN STORE NOW: <strong className="tabular-nums">{inStoreCount(time)}</strong>
        </div>

        <div
          data-hud="checkout-queue"
          className="retail-hud retail-chip absolute hidden @min-[560px]:block bottom-2 right-2 text-right text-verification"
        >
          <span className="flex items-center justify-end gap-1">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-verification" />
            {storeQueue.name} · LANES 1–{storeQueue.lanes}: {storeQueue.people} People
          </span>
          <span className="hidden text-muted-foreground @min-[560px]:block">
            Wait Time: {storeQueue.wait} · Status: <span className="text-verification">{storeQueue.status}</span>
          </span>
        </div>

        <div data-hud="legend" className="retail-hud retail-chip absolute bottom-2 left-2 hidden @min-[560px]:block">
          <span className="block text-muted-foreground">DWELL TIME · DEMO DATA</span>
          <span className="mt-0.5 flex items-center gap-1.5">
            Low<span className="heat-scale h-1.5 w-16 rounded-full" />High
          </span>
        </div>
      </div>

      {!compact && <section data-hud="footfall" aria-label="Footfall dashboard" className="retail-hud audience-panel mt-2 rounded-md p-3">
        <h4 className="flex items-center gap-1.5 text-[10px] font-semibold tracking-wide text-primary">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-destructive" />
          FOOTFALL · DEMO DATA
        </h4>

        <div className="mt-2 grid grid-cols-2 gap-2 @min-[560px]:grid-cols-4">
          {[
            ["Visitors today", footfallTotal.toLocaleString("en-US")],
            ["Peak hour", `${peakHour.hour}:00 · ${peakHour.people}`],
            ["Avg. dwell", footfall.dwell],
            ["Conversion", `${footfall.conversion}%`],
          ].map(([label, value]) => (
            <div key={label} className="rounded-md bg-secondary/60 p-2">
              <div className="text-muted-foreground">{label}</div>
              <div className="mt-0.5 text-sm text-primary tabular-nums">{value}</div>
            </div>
          ))}
        </div>

        <p className="mt-3 text-muted-foreground">Hourly entries</p>
        <div className="mt-1 flex h-14 items-end gap-1">
          {footfall.hours.map((hour, index) => (
            <div key={hour.hour} className="flex h-full flex-1 items-end">
              <span
                data-footfall={hour.hour}
                className={`footfall-bar w-full rounded-t-sm ${hour.hour === peakHour.hour ? "bg-verification" : "bg-primary/70"}`}
                style={{ height: `${(hour.people / peakHour.people) * 100}%`, animationDelay: `${index * 0.05}s` }}
              />
            </div>
          ))}
        </div>
        <div className="mt-1 hidden gap-1 text-[9px] text-muted-foreground @min-[560px]:flex">
          {footfall.hours.map(hour => (
            <span key={hour.hour} className="flex-1 text-center">
              {hour.hour}
            </span>
          ))}
        </div>

        <p className="mt-3 text-muted-foreground">Time by zone</p>
        <div className="mt-1 flex h-2 overflow-hidden rounded-full bg-muted">
          {footfall.zones.map(zone => (
            <span key={zone.name} className={`audience-bar ${zone.tone}`} style={{ width: `${zone.pct}%` }} />
          ))}
        </div>
        <div className="mt-1 flex flex-wrap gap-x-3">
          {footfall.zones.map(zone => (
            <span key={zone.name} className={zone.tone.replace("bg-", "text-")}>
              {zone.name}: {zone.pct}%
            </span>
          ))}
        </div>
      </section>}
    </div>
  );
}
