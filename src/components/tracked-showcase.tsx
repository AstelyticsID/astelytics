import { useEffect, useRef, useState } from "react";
import { AlertTriangle } from "lucide-react";
import { boxAt, cityTracks, CITY_REVIEW_END, peakAgeRange, terminalTracks } from "@/lib/showcase-tracks";
import { layoutBadges } from "@/lib/hud-layout";
import { AudiencePanel, RetailOverlay } from "@/components/retail-overlay";

export function TrackedShowcase({ src, retail = false, full = false, fullClip = false, onEnded, epoch }: { src: string; retail?: boolean; full?: boolean; fullClip?: boolean; onEnded?: () => void; epoch?: number }) {
  const video = useRef<HTMLVideoElement>(null);
  const [time, setTime] = useState(0);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      const element = video.current;
      if(element && epoch !== undefined && element.readyState>=2 && !element.seeking){
        const span=retail?3.8:CITY_REVIEW_END;
        const target=((performance.now()-epoch)/1000)%span;
        if(Math.abs(element.currentTime-target)>.35)element.currentTime=target;
      }
      if (element && !retail && !fullClip && element.currentTime >= CITY_REVIEW_END) {
        if (onEnded) onEnded();
        else element.currentTime = 0;
      }
      setTime(element?.currentTime ?? 0);
      frame = requestAnimationFrame(update);
    };
    frame = requestAnimationFrame(update);
    return () => cancelAnimationFrame(frame);
  }, [retail, fullClip, onEnded, epoch]);
  const tracks = retail ? terminalTracks : cityTracks;
  const alert = retail && time >= 1.5 && time <= 4;
  const active = tracks.flatMap(track => {
    const box = boxAt(track, time);
    return box ? [{ ...track, box }] : [];
  });
  const badges = retail ? [] : layoutBadges(active, 1280, 720);
  const frame = <div className="tracked-showcase @container relative aspect-video overflow-hidden rounded-lg bg-secondary" aria-label={retail ? "Retail camera demonstration" : "City camera demonstration"}>
    <video ref={video} src={src} autoPlay muted playsInline loop={!onEnded} onEnded={onEnded} className="absolute inset-0 h-full w-full object-cover" />
    {retail && <RetailOverlay time={time} full={full} />}
    {active.map(track => {
      const [x,y,w,h] = track.box;
      const danger = track.alarm && alert;
      return <div key={track.id} data-track={track.id} className={`pointer-events-none absolute border ${danger ? "border-destructive" : track.pedestrian ? "border-verification" : "border-primary"}`} style={{ left: `${x*100}%`, top: `${y*100}%`, width: `${w*100}%`, height: `${h*100}%` }}>
        {retail && <span data-hud={track.id} className={`retail-hud tracking-label absolute bottom-full mb-0.5 rounded-sm ${danger ? "" : "hidden @min-[560px]:block"} ${track.anchor === "right" ? "right-0 text-right" : "left-0"} ${danger ? "bg-destructive text-destructive-foreground" : "border border-primary/60 bg-background/85 text-primary"}`}>
          <span className="hidden @min-[560px]:block">{track.label}</span>
          <span className="hidden @min-[720px]:block">{track.metadata}{danger ? "" : ` · ${track.confidence}`}</span>
          {danger && <strong className="block">WATCHLIST MATCH {track.confidence}</strong>}
        </span>}
        {danger && <div className="absolute left-[20%] right-[20%] top-[3%] h-[20%] animate-pulse border-2 border-destructive" />}
      </div>;
    })}
    {!retail && <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 1280 720" aria-hidden="true">
      {badges.map(badge => {
        const track = active.find(item => item.id === badge.id);
        if (!track) return null;
        return <foreignObject key={badge.id} x={badge.x} y={badge.y} width={badge.w} height={badge.h}><div data-hud={badge.id} className={`city-hud rounded-sm border bg-background/85 font-mono ${track.pedestrian ? "border-verification/60 text-verification" : "border-primary/60 text-primary"}`}>{track.label}{track.metadata ? ` · ${track.metadata}` : ""}</div></foreignObject>;
      })}
    </svg>}
    {alert && <div role="status" data-hud="alert" className="retail-hud absolute right-2 top-2 flex items-center gap-1.5 rounded-sm bg-destructive/95 px-2 py-1 text-destructive-foreground"><AlertTriangle className="h-3 w-3 shrink-0" /><strong>SECURITY ALERT</strong><span className="hidden opacity-90 @min-[560px]:inline">· Watchlist match at entrance</span></div>}
  </div>;
  if (!retail || !full) return frame;
  // Narrow screens move the audience panel under the footage so it never covers the floor overlays.
  return <div className="@container">
    {frame}
    <AudiencePanel peak={peakAgeRange()} showQueue className="mt-2 @min-[720px]:hidden" />
  </div>;
}
