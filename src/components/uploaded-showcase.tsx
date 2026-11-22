import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import mall from "@/assets/mall-atrium.mp4.asset.json";
import incident from "@/assets/incident-safety.mp4.asset.json";
import { incidentAt, MALL_ANALYTICS, MALL_HEAT, mallBoxes } from "@/lib/vms-demo";

export function UploadedShowcase({kind, camera, epoch, view, onClock}: {kind:"mall"|"incident";camera?:string;epoch?:number;view?:"boxes"|"thermal";onClock?:(time:number)=>void}) {
  const video=useRef<HTMLVideoElement>(null);
  const [time,setTime]=useState(0),[heat,setHeat]=useState(true);
  useEffect(()=>{
    let frame=0;
    const tick=()=>{
      const el=video.current;
      if(el){
        if(epoch !== undefined && el.duration && el.readyState>=2 && !el.seeking){const target=((performance.now()-epoch)/1000)%el.duration;if(Math.abs(el.currentTime-target)>.35)el.currentTime=target;}
        setTime(el.currentTime);
      }
      frame=requestAnimationFrame(tick);
    };
    frame=requestAnimationFrame(tick);return()=>cancelAnimationFrame(frame);
  },[epoch]);
  const event=kind==="incident"?incidentAt(time):undefined;
  const showHeat=view ? view==="thermal" : kind==="mall" && heat;
  const showBoxes=view!=="thermal";
  const a=MALL_ANALYTICS;
  return <div className="uploaded-feed @container relative aspect-video w-full overflow-hidden bg-secondary" data-scene={kind} data-time={time.toFixed(2)} data-incident={event?.title}>
    <video ref={video} src={kind==="mall"?mall.url:incident.url} autoPlay loop muted playsInline preload="auto" onTimeUpdate={e=>{setTime(e.currentTarget.currentTime);onClock?.(e.currentTarget.currentTime);}} className="absolute inset-0 h-full w-full object-cover"/>
    {showHeat && <div className="pointer-events-none absolute inset-0">{(kind==="mall"?MALL_HEAT:[{x:62,y:66,w:38,h:42,tone:event?.tone==="warning"?"medium":"high"}]).map((zone,i)=><span key={i} className={`thermal-zone thermal-${zone.tone}`} style={{left:`${zone.x}%`,top:`${zone.y}%`,width:`${zone.w}%`,height:`${zone.h}%`}}/>)}</div>}
    {kind==="mall" && showBoxes && mallBoxes(time).map(track=><div key={track.id} className="pointer-events-none absolute border border-primary" style={{left:`${track.box[0]}%`,top:`${track.box[1]}%`,width:`${track.box[2]}%`,height:`${track.box[3]}%`}}><span className="absolute bottom-full bg-background/85 px-1 font-mono text-[9px] text-primary">ID #{track.id}</span></div>)}
    {event && showBoxes && <div className={`incident-box pointer-events-none absolute border-2 ${event.tone==="warning"?"border-warning text-warning":"border-destructive text-destructive"}`} style={{left:`${event.box[0]}%`,top:`${event.box[1]}%`,width:`${event.box[2]}%`,height:`${event.box[3]}%`}}><span className="incident-label absolute bottom-full right-0 bg-background/90 px-1 py-0.5 font-mono text-[10px]">{event.label}</span></div>}
    <div data-camera-badge className="absolute left-2 top-2 max-w-[75%] bg-background/85 px-1.5 py-1 font-mono text-[9px] text-primary">{camera ?? (kind==="mall"?"CAM-04":"CAM-05")} · {kind==="mall"?"ATRIUM":"INCIDENT & HSE"} · DEMO</div>
    {kind==="mall" && !view && <Button variant="outline" size="sm" className="absolute right-2 top-2 h-6 bg-background/85 px-2 text-[9px]" onClick={()=>setHeat(!heat)} aria-pressed={heat}>Heatmap: {heat?"ON":"OFF"}</Button>}
    {kind==="mall" ? <>
      <div className="mall-stats absolute bottom-2 left-2 max-w-[70%] bg-background/85 px-2 py-1 font-mono text-[10px] text-foreground"><div>Total Visitors: {a.visitors.toLocaleString("en-US")} today · {a.inFrame} in frame</div><div className="mall-secondary text-muted-foreground">Gender: {a.female}% Female / {a.male}% Male</div><div className="mall-tertiary text-muted-foreground">Age: 18–24 (21%), 25–34 (43%), 35–44 (22%), 45+ (14%)</div><div className="mall-secondary flex items-center gap-2"><span>Peak Hours: {a.peak} ({a.perHour}/hr)</span><span className="flex h-4 items-end gap-0.5" aria-label="Peak traffic sparkline">{[25,38,52,44,67,100,100,100,57].map((h,i)=><span key={i} className="w-1 bg-primary" style={{height:`${h}%`}}/>)}</span></div></div>
      {showHeat && <div className="thermal-legend absolute bottom-2 right-2 bg-background/85 px-2 py-1 font-mono text-[9px]"><div className="thermal-scale mb-1 h-1.5 w-24"/>Low (Blue) → High (Red)</div>}
    </> : event && <div className={`incident-banner absolute bottom-2 left-2 right-2 bg-background/90 px-2 py-1 font-mono text-[10px] ${event.tone==="warning"?"text-warning":"text-destructive"}`}>{event.alert}{event.at===0?` (${camera??"CAM-05"})`:""}</div>}
  </div>;
}