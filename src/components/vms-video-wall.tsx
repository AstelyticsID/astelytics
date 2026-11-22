import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Grid2X2, Maximize2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DemoFeed } from "@/components/demo-feed";
import { VMS_CAMERAS, vmsEvents, INCIDENT_DURATION, type EventFilter } from "@/lib/vms-demo";
import { useI18n } from "@/lib/i18n";
function WallBody() {
  const [focus,setFocus]=useState<number|null>(null),[filter,setFilter]=useState<EventFilter>("All"),[time,setTime]=useState(0);
  const [epoch]=useState(()=>performance.now());
  useEffect(()=>{const timer=setInterval(()=>setTime((performance.now()-epoch)/1000),100);return()=>clearInterval(timer);},[epoch]);
  const selected=focus===null?VMS_CAMERAS:VMS_CAMERAS.filter((_,i)=>i===focus);
  const events=vmsEvents(time,filter);
  return <div className="grid min-w-0 gap-5 lg:grid-cols-[minmax(0,1fr)_290px]">
    <div className="min-w-0"><div className="mb-3 flex items-center justify-between gap-2">{focus!==null&&<Button variant="outline" onClick={()=>setFocus(null)}><ArrowLeft/>Back to video wall</Button>}<span className="font-mono text-[10px] text-muted-foreground">DEMO PLAYBACK · {time.toFixed(1)}s</span></div>
      <div className={`grid gap-3 ${focus===null?"grid-cols-2":"grid-cols-1"}`}>{selected.map(camera=>{const index=VMS_CAMERAS.indexOf(camera);return <article key={camera.name} className="min-w-0 overflow-hidden rounded-md border border-border"><DemoFeed source={camera.source} epoch={epoch} camera={`CAM-${String(index+1).padStart(2,"0")}`} onClock={camera.source!=="incident"?undefined:local=>{const elapsed=(performance.now()-epoch)/1000;setTime(previous=>Math.max(previous,Math.floor(elapsed/INCIDENT_DURATION)*INCIDENT_DURATION+local));}}/><Button variant="ghost" aria-label={`Focus CAM-${String(index+1).padStart(2,"0")} ${camera.name}`} className="h-auto w-full justify-between whitespace-normal px-2 py-2 text-left font-mono text-[10px]" onClick={()=>setFocus(index)}><span>CAM-{String(index+1).padStart(2,"0")} · {camera.name}</span><Maximize2 className="h-3 w-3 shrink-0"/></Button></article>;})}</div>
      {focus!==null&&<div className="mt-4 flex flex-wrap gap-5 border-t border-border pt-3 font-mono text-xs text-primary"><span>FPS: 30</span><span>Latency: 34ms</span><span>Codec: H.264</span><span className="text-muted-foreground">DEMONSTRATION TELEMETRY</span></div>}
      <p className="mt-3 text-[10px] text-muted-foreground">Recorded demonstration footage · Annotated AI events and illustrative analytics, not connected camera feeds.</p>
    </div>
    <aside className="min-w-0 border-t border-border pt-4 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0"><h3 className="font-semibold">Real-Time Event Stream</h3><div className="my-3 flex flex-wrap gap-1">{(["All","Safety / Incidents","Watchlist","LPR","Queue/Crowd"] as const).map(value=><Button size="sm" key={value} variant={filter===value?"default":"outline"} onClick={()=>setFilter(value)} aria-pressed={filter===value} className="px-2 text-[10px]">{value}</Button>)}</div><div className="max-h-[58dvh] overflow-y-auto" aria-label="Demonstration events">{events.length===0?<p className="py-6 text-xs text-muted-foreground">Waiting for matching events…</p>:events.map(event=><div data-event-category={event.category} key={event.id} className="border-b border-border py-3"><div className="mb-2 flex justify-between font-mono text-[9px] text-muted-foreground"><span>{event.at.toFixed(1)}s</span><span className="text-primary">{event.confidence}</span></div><p className={`text-xs leading-relaxed ${event.category==="Safety / Incidents"?"text-destructive":"text-foreground"}`}>{event.title}<span className="mt-1 block font-mono text-[9px] text-muted-foreground">{event.camera} · DEMO EVENT</span></p></div>)}</div></aside>
  </div>;
}
export function VmsVideoWall() {
  const [open,setOpen]=useState(false);
  const { t } = useI18n();
  return <Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild><Button variant="outline" className="mt-5 h-auto whitespace-normal border-primary/40 py-3 text-primary hover:shadow-glow"><Grid2X2/>{t("cta.city")}<ArrowRight className="rtl:rotate-180"/></Button></DialogTrigger><DialogContent className="max-h-[94dvh] w-[calc(100%-24px)] max-w-[1600px] overflow-y-auto"><DialogHeader className="pr-6"><DialogTitle>Astelytics VMS — Live Video Wall</DialogTitle><DialogDescription>ENTERPRISE VIDEO MANAGEMENT SYSTEM · SYNCHRONIZED MULTI-CAMERA FEEDS & AI EVENTS</DialogDescription></DialogHeader>{open&&<WallBody/>}</DialogContent></Dialog>;
}
