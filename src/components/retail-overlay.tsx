import { audience, countingLineFlash, peakAgeRange, queueZone, visitorCount } from "@/lib/showcase-tracks";

// Thermal blobs sit on the reviewed floor area: entrance, main walking path and queue zone.
const heat = [
  { kind: "heat-high", x: 50, y: 73, w: 24, h: 11, delay: 0 },
  { kind: "heat-high", x: 46, y: 85, w: 30, h: 14, delay: .8 },
  { kind: "heat-mid", x: 41, y: 96, w: 32, h: 12, delay: 1.6 },
  { kind: "heat-mid", x: 83, y: 86, w: 26, h: 20, delay: .4 },
  { kind: "heat-low", x: 20, y: 88, w: 24, h: 14, delay: 1.2 },
  { kind: "heat-low", x: 66, y: 77, w: 16, h: 10, delay: 2 },
];

export function RetailOverlay({ time, full }: { time: number; full: boolean }) {
  const flash = countingLineFlash(time);
  const peak = peakAgeRange();
  return <>
    <div className="retail-thermal absolute inset-0" aria-hidden="true">
      {heat.map(blob => <span key={`${blob.x}-${blob.y}`} className={`heat-blob ${blob.kind}`} style={{ left: `${blob.x}%`, top: `${blob.y}%`, width: `${blob.w}%`, height: `${blob.h}%`, animationDelay: `${blob.delay}s` }} />)}
    </div>
    <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 1280 720" preserveAspectRatio="none" aria-hidden="true">
      <polygon points="884,522 1236,522 1268,708 846,708" className="queue-zone" vectorEffect="non-scaling-stroke" />
      <line x1="390" y1="582" x2="836" y2="582" className={`counting-line${flash ? " is-flashing" : ""}`} vectorEffect="non-scaling-stroke" />
    </svg>
    <span className="retail-hud absolute hidden @min-[560px]:block left-[30.5%] top-[80.8%] -translate-y-[calc(100%+3px)] text-primary">LINE IN</span>
    <div data-hud="visitors" className={`retail-hud retail-chip absolute left-2 top-2 ${flash ? "is-flashing" : ""}`}>VISITORS IN: <strong className="tabular-nums">{visitorCount(time)}</strong></div>
    <div data-hud="queue" className="retail-hud retail-chip absolute hidden @min-[560px]:block bottom-[28.6%] right-[2.5%] text-right text-verification">
      <span className="flex items-center justify-end gap-1"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-verification" />{queueZone.name}: {queueZone.people} People</span>
      <span className="hidden text-muted-foreground @min-[560px]:block">Wait Time: {queueZone.wait} · Status: <span className="text-verification">{queueZone.status}</span></span>
    </div>
    <div data-hud="legend" className="retail-hud retail-chip absolute bottom-2 left-2 hidden @min-[560px]:block">
      <span className="block text-muted-foreground">DWELL TIME · DEMO DATA</span>
      <span className="mt-0.5 flex items-center gap-1.5">Low<span className="heat-scale h-1.5 w-16 rounded-full" />High</span>
    </div>
    {full && <AudiencePanel peak={peak} className="absolute right-2 top-10 hidden w-[218px] @min-[720px]:block" />}
  </>;
}

export function AudiencePanel({ peak, showQueue = false, className = "" }: { peak: string; showQueue?: boolean; className?: string }) {
  return <section data-hud="audience" aria-label="Audience demographics" className={`retail-hud audience-panel rounded-md p-2.5 ${className}`}>
    <h4 className="flex items-center gap-1.5 text-[10px] font-semibold tracking-wide text-primary"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-destructive" />AUDIENCE DEMOGRAPHICS (LIVE)</h4>
    <p className="mt-2 text-muted-foreground">Gender split</p>
    <div className="mt-1 flex h-2 overflow-hidden rounded-full bg-muted">
      <span className="audience-bar bg-audience-female" style={{ width: `${audience.female.pct}%` }} />
      <span className="audience-bar bg-primary" style={{ width: `${audience.male.pct}%`, animationDelay: ".25s" }} />
    </div>
    <div className="mt-1 flex justify-between"><span className="text-audience-female">Female: {audience.female.pct}% ({audience.female.count})</span><span className="text-primary">Male: {audience.male.pct}% ({audience.male.count})</span></div>
    <p className="mt-2 text-muted-foreground">Age distribution</p>
    <ul className="mt-1 grid gap-1">
      {audience.ages.map((age, index) => {
        const isPeak = age.range === peak;
        return <li key={age.range} className={`grid grid-cols-[36px_1fr_52px] items-center gap-1.5 ${isPeak ? "text-verification" : ""}`}>
          <span>{age.range}</span>
          <span className="h-1.5 overflow-hidden rounded-full bg-muted"><span className={`audience-bar block h-full ${isPeak ? "bg-verification" : "bg-primary/70"}`} style={{ width: `${(age.pct / 42) * 100}%`, animationDelay: `${.15 * index + .3}s` }} /></span>
          <span className="text-right">{age.pct}%{isPeak ? " PEAK" : ""}</span>
        </li>;
      })}
    </ul>
    <div className="mt-2 flex justify-between border-t border-border pt-1.5"><span className="text-muted-foreground">Avg. Dwell Time</span><span className="text-primary">{audience.dwell}</span></div>
    {showQueue && <div className="mt-1 flex justify-between gap-2 text-verification"><span>{queueZone.name}: {queueZone.people} People</span><span>Wait {queueZone.wait} · {queueZone.status}</span></div>}
  </section>;
}
