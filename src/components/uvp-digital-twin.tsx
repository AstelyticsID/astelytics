import { useEffect, useRef, useState } from "react";
import { Activity, ArrowRight, BatteryCharging, Box, Camera, Fan, Flame, LockKeyhole, Radar, Radio, RotateCcw, ShieldCheck, Unlock, Workflow, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TWIN_CAMERA_ZONES, TWIN_PIPELINES, pipelineStage, twinHistory, twinTelemetry, type TwinAction, type TwinState } from "@/lib/uvp-twin";
import twinVideo from "@/assets/digital-twin-3d.mp4.asset.json";

type TwinProps = { state: TwinState; time: number; act: (action: TwinAction) => void };
export function DigitalTwinMap({ selectedCamera, onCamera, matrixHeight }: { selectedCamera: string | null; onCamera: (id: string) => void; matrixHeight: number | null }) {
  return <section className="min-w-0">
    <h3 className="flex items-center gap-2 text-sm font-semibold"><Box className="h-4 w-4 shrink-0 text-primary" />Embedded GIS & Digital Twin</h3>
    <p className="mb-3 mt-2 font-mono text-[9px] text-verification">3D SPATIAL DIGITAL TWIN <span className="text-muted-foreground">· RECORDED DEMONSTRATION</span></p>
    <div data-testid="digital-twin-viewport" dir="ltr" className="@container relative aspect-[1.35/1] w-full min-w-0 overflow-hidden rounded-md border border-primary/25 bg-secondary/20 shadow-glow" style={matrixHeight ? { height: `${matrixHeight}px` } : undefined} aria-label="3D Digital Twin campus video">
      <video className="h-full w-full object-cover" src={twinVideo.url} autoPlay loop muted playsInline preload="auto" onCanPlay={event => { void event.currentTarget.play().catch(() => {}); }} aria-label="Recorded 3D Digital Twin with buildings, streets and projected camera feeds" />
      <div className="pointer-events-none absolute left-2 top-2 flex items-center gap-2 rounded-sm border border-primary/30 bg-background/80 px-2 py-1.5 font-mono text-[8px] text-primary shadow-glow backdrop-blur-md @min-[420px]:text-[9px]">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-verification motion-reduce:animate-none" />
        3D DIGITAL TWIN · SPATIAL SYNC LIVE
      </div>
      <span className="pointer-events-none absolute right-2 top-2 rounded-sm bg-background/75 px-1.5 py-1 font-mono text-[7px] text-muted-foreground backdrop-blur-md">DEMO</span>
      <div className="absolute inset-x-2 bottom-2 rounded-md border border-border bg-background/80 p-2 shadow-glow backdrop-blur-md">
        <div className="grid grid-cols-2 gap-1 @min-[430px]:grid-cols-4" role="group" aria-label="3D twin camera zones">
          {TWIN_CAMERA_ZONES.map(zone => <Button key={zone.id} variant="ghost" aria-pressed={selectedCamera === zone.id} onClick={() => onCamera(zone.id)} className={`h-auto min-w-0 whitespace-normal border px-1.5 py-1.5 font-mono text-[8px] leading-tight @min-[430px]:text-[9px] ${selectedCamera === zone.id ? "border-primary bg-primary/15 text-primary" : "border-transparent text-muted-foreground"}`}>{zone.id} · {zone.label}</Button>)}
        </div>
        <p aria-live="polite" className="mt-1.5 flex items-center gap-1.5 border-t border-border pt-1.5 font-mono text-[7px] text-verification @min-[430px]:text-[8px]"><span className="h-1 w-1 shrink-0 rounded-full bg-verification" />{selectedCamera ? `${selectedCamera} · ` : ""}Synced to 3D Twin · Telemetry Active</p>
      </div>
    </div>
  </section>;
}

function Sparkline({ values, warning = false }: { values: number[]; warning?: boolean }) {
  const min = Math.min(...values) - .3, range = Math.max(...values) - min + .3;
  const points = values.map((v, i) => `${i * 100 / 23},${24 - (v - min) / range * 21}`).join(" ");
  return <svg viewBox="0 0 100 28" preserveAspectRatio="none" className="h-7 w-full" aria-hidden="true"><polyline points={points} fill="none" strokeWidth="1.4" className={warning ? "stroke-warning" : "stroke-primary"} /></svg>;
}

function AccessScene({ state }: { state: TwinState }) {
  return <div className="my-4 border-y border-border py-3" data-access-scene>
    <svg viewBox="0 0 300 100" className="h-28 w-full" role="img" aria-label={`Demonstration gate ${state.barrierOpen ? "open" : "closed"} and terminal ${state.unlocked ? "unlocked" : "locked"}`}>
      <defs><pattern id="barrier-stripes" width="14" height="10" patternUnits="userSpaceOnUse" patternTransform="skewX(-25)"><rect width="14" height="10" className="fill-foreground"/><rect width="7" height="10" className="fill-warning"/></pattern></defs>
      <path d="M10 84H165 M190 84H290" className="stroke-border" strokeWidth="2"/>
      <path d="M70 88H157" className="stroke-muted-foreground" strokeDasharray="8 8"/>
      <rect x="20" y="36" width="22" height="48" rx="3" className="fill-secondary stroke-primary"/>
      <circle cx="31" cy="49" r="4" className={state.barrierOpen ? "fill-verification" : "fill-destructive"}/>
      <g className={`twin-barrier ${state.barrierOpen ? "is-open" : ""}`}><rect x="32" y="34" width="125" height="8" rx="2" fill="url(#barrier-stripes)"/></g>
      <circle cx="34" cy="38" r="5" className="fill-primary"/>
      <path d="M65 70H155" className="stroke-primary twin-access-beam" strokeWidth="2"/>
      <g className={state.barrierOpen ? "twin-car is-open" : "twin-car"}><path d="M94 61L101 52H127L137 61V72H90V62Z" className="fill-secondary stroke-primary"/><path d="M103 55H125L130 61H98Z" className="fill-primary/30"/><circle cx="100" cy="73" r="5" className="fill-muted-foreground"/><circle cx="127" cy="73" r="5" className="fill-muted-foreground"/></g>
      <rect x="202" y="35" width="13" height="49" rx="2" className="fill-secondary stroke-primary"/><rect x="269" y="35" width="13" height="49" rx="2" className="fill-secondary stroke-primary"/>
      <path d="M215 43V78H242V43Z" className={`fill-primary/20 stroke-primary twin-turnstile-left ${state.unlocked ? "is-open" : ""}`}/><path d="M269 43V78H242V43Z" className={`fill-primary/20 stroke-primary twin-turnstile-right ${state.unlocked ? "is-open" : ""}`}/>
      <path d="M234 65H252M247 60L252 65L247 70" className={state.unlocked ? "stroke-verification" : "stroke-destructive"} strokeWidth="2" fill="none"/>
      <text x="85" y="99" textAnchor="middle" className="fill-muted-foreground text-[8px]">GATE A · LPR / RFID</text><text x="242" y="99" textAnchor="middle" className="fill-muted-foreground text-[8px]">TERMINAL</text>
    </svg>
  </div>;
}

export function TwinControlCards({ state, time, act }: TwinProps) {
  const metrics = twinTelemetry(state, time);
  const sensors = [
    { id: "north", label: "Perimeter North", type: "IR beam", icon: Radio, action: "sensor-north" },
    { id: "bay", label: "Service Bay", type: "Motion", icon: Radar, action: "sensor-bay" },
    { id: "fire", label: "Server Room", type: "Smoke / heat", icon: Flame, action: "sensor-fire" },
  ] as const;
  return <section data-twin-controls className="mt-6 border-t border-border pt-5"><h3 className="mb-3 flex flex-wrap items-center gap-2 text-sm font-semibold"><ShieldCheck className="h-4 w-4 text-primary"/>PSIM & SCADA Subsystem Status<span className="ml-auto font-mono text-[9px] text-muted-foreground">SIMULATED CONTROLS</span></h3>
    <div className="grid gap-3 lg:grid-cols-3">
      <article className="flex min-w-0 flex-col rounded-md border border-border bg-secondary/20 p-4"><h4 className="text-xs font-semibold">Access Control & Barriers (PSIM)</h4><AccessScene state={state}/><div aria-label="Access status" className="mb-4 space-y-3 text-[11px]">{[["Main Gate Barrier",state.barrierOpen],["Terminal Turnstiles",state.unlocked]].map(([label,open])=><p key={String(label)} className="flex flex-wrap justify-between gap-1"><span>{label}</span><strong className={open ? "text-verification" : "text-warning"}>{open ? "ACCESS GRANTED" : "LOCKED"}</strong></p>)}</div><Button className="mt-auto h-auto w-full whitespace-normal py-2 text-xs" variant="outline" onClick={()=>act("access")} aria-pressed={state.unlocked}>{state.unlocked ? <LockKeyhole className="h-3 w-3"/> : <Unlock className="h-3 w-3"/>}{state.unlocked ? "Secure Gate & Terminal" : "Emergency Unlock"}</Button></article>
      <article className="flex min-w-0 flex-col rounded-md border border-border bg-secondary/20 p-4"><h4 className="text-xs font-semibold">SCADA Power & Facility Telemetry</h4><p role="status" className={`my-3 flex items-center gap-2 font-mono text-[9px] ${state.warning ? "text-warning" : "text-verification"}`}><span className="h-1.5 w-1.5 rounded-full bg-current motion-safe:animate-pulse"/>{state.warning ? "OVERLOAD · ZONE 04" : "SIMULATED TELEMETRY · NORMAL"}</p>
        <div className="grid grid-cols-2 gap-x-4 gap-y-3 border-y border-border py-3">{[
          { id: "load", label: "Substation load", value: metrics.load.toFixed(1), unit: "%", detail: `${metrics.frequency.toFixed(1)} Hz`, icon: Zap },
          { id: "voltage", label: "Grid voltage", value: metrics.voltage.toFixed(1), unit: "V", detail: state.warning ? "Threshold exceeded" : "Three-phase supply", icon: Activity },
          { id: "cooling", label: "HVAC & Cooling", value: metrics.cooling, unit: "°C", detail: "Cooling circuit", icon: Fan },
          { id: "ups", label: "UPS reserve", value: metrics.ups.toFixed(1), unit: "%", detail: `${Math.floor(metrics.reserve/60)}h ${metrics.reserve%60}m standby`, icon: BatteryCharging },
        ].map(metric=><div key={metric.id} className="min-w-0"><p className="flex items-center gap-1 text-[9px] text-muted-foreground"><metric.icon className={`h-3 w-3 shrink-0 ${metric.id === "cooling" ? "motion-safe:animate-[spin_4s_linear_infinite]" : ""}`}/>{metric.label}</p><p data-twin-metric={metric.id} className={`mt-1 font-mono text-xl tabular-nums ${state.warning && (metric.id === "load" || metric.id === "voltage") ? "text-warning" : "text-primary"}`}>{metric.value}<span className="ml-1 text-[10px] text-muted-foreground">{metric.unit}</span></p><Sparkline values={twinHistory(state,time,metric.id as "load"|"voltage"|"cooling"|"ups")} warning={state.warning}/><p className="text-[8px] text-muted-foreground">{metric.detail}</p></div>)}</div>
        <Button variant="outline" className="mt-4 h-auto w-full whitespace-normal py-2 text-xs" onClick={()=>act("warning")}><Zap className="h-3 w-3"/>{state.warning ? "Clear SCADA Warning" : "Simulate SCADA Warning"}</Button>
      </article>
      <article className="flex min-w-0 flex-col rounded-md border border-border bg-secondary/20 p-4"><h4 className="text-xs font-semibold">Perimeter & Fire Safety Matrix</h4><div className="my-4 grid grid-cols-3 gap-2">{sensors.map(sensor=>{
        const alarm = state.alarms.includes(sensor.id);
        return <Button key={sensor.id} variant="ghost" aria-label={`Test ${sensor.label} sensor`} aria-pressed={alarm} disabled={!state.armed} onClick={()=>act(sensor.action)} className={`relative flex h-auto min-w-0 flex-col overflow-hidden whitespace-normal rounded-sm border px-1 py-3 text-center ${alarm ? "border-destructive bg-destructive/10 text-destructive" : state.armed ? "border-verification/30 text-verification" : "border-border text-muted-foreground"}`}><sensor.icon className={`mb-2 h-6 w-6 ${alarm ? "motion-safe:animate-pulse" : ""}`}/><span className="min-h-8 text-[9px] leading-tight text-foreground">{sensor.label}</span><span className="mt-2 font-mono text-[8px]">{alarm ? "ALARM" : state.armed ? "ARMED" : "DISARMED"}</span><span className="mt-1 text-[7px] text-muted-foreground">{sensor.type}</span>{state.armed && !alarm && <span className="twin-sensor-sweep pointer-events-none absolute inset-x-0 top-0 h-px bg-verification/60"/>}</Button>;
      })}</div><p role="status" className={`mb-4 flex items-center gap-2 font-mono text-[9px] ${state.alarms.length ? "text-destructive" : "text-verification"}`}><ShieldCheck className="h-3 w-3"/>{state.alarms.length ? `${state.alarms.length} SIMULATED ALARM${state.alarms.length>1 ? "S" : ""}` : state.armed ? "ALL ZONES SECURE" : "SENSOR TESTS PAUSED"}</p><div className="mt-auto flex gap-2"><Button variant="outline" className="h-auto min-w-0 flex-1 whitespace-normal py-2 text-xs" onClick={()=>act("arm")}><ShieldCheck className="h-3 w-3"/>{state.armed ? "Disarm Matrix" : "Arm Matrix"}</Button><Button variant="outline" size="icon" title="Reset simulated sensor alarms" aria-label="Reset simulated sensor alarms" disabled={!state.alarms.length} onClick={()=>act("reset-sensors")}><RotateCcw className="h-4 w-4"/></Button></div></article>
    </div>
  </section>;
}

export function TwinPipelines({ state, time, act }: TwinProps) {
  const [pulse,setPulse] = useState<{ id: "fall" | "lpr"; start: number } | null>(null);
  const [completed,setCompleted] = useState<string | null>(null);
  const finished = useRef(false);
  const stage = pulse ? pipelineStage(pulse.start,time) : -1;
  useEffect(()=>{
    if (!pulse || stage < 3 || finished.current) return;
    finished.current = true;
    act(pulse.id); setCompleted(pulse.id); setPulse(null);
  },[pulse,stage,act]);
  function trigger(id: "fall"|"lpr") { finished.current=false;setCompleted(null);setPulse({id,start:time}); }
  return <section className="mt-6 border-t border-border pt-5"><h3 className="mb-3 flex flex-wrap items-center gap-2 text-sm font-semibold"><Workflow className="h-4 w-4 text-primary"/>Active Automation Workflows<span className="ml-auto font-mono text-[9px] text-warning">SIMULATED</span></h3>
    <div className="space-y-4">{TWIN_PIPELINES.map(pipeline=><div key={pipeline.id} className="border-b border-border pb-4"><div className="mb-3 flex flex-wrap items-center justify-between gap-2"><div className="flex items-center gap-3"><span className="font-mono text-[10px] text-muted-foreground">{pipeline.label}</span><span role="status" className={`font-mono text-[9px] ${completed===pipeline.id ? "text-verification" : "text-primary"}`}>{pulse?.id===pipeline.id ? `PROCESSING · STEP ${Math.min(stage+1,3)} / 3` : completed===pipeline.id ? "COMPLETE · 2.4s SIMULATED" : "READY"}</span></div><Button variant="outline" size="sm" disabled={pulse!==null} aria-label={`Simulate Trigger ${pipeline.label}`} onClick={()=>trigger(pipeline.id)} className="text-[10px]"><Zap className="h-3 w-3"/>Simulate Trigger</Button></div>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-stretch">{pipeline.nodes.map((label,i)=>{
        const running=pulse?.id===pipeline.id, done=completed===pipeline.id || (running && stage>i), active=running && stage===i;
        const Icon=i===0 ? Camera : i===1 ? Workflow : Unlock;
        return <div key={label} className="flex min-w-0 flex-1 flex-col items-stretch gap-2 sm:flex-row"><div data-pipeline-node={`${pipeline.id}-${i}`} className={`flex min-h-24 min-w-0 flex-1 flex-col justify-center rounded-sm border p-3 transition-colors ${active ? "border-primary bg-primary/15 text-primary" : done ? "border-verification/50 bg-verification/5" : "border-border bg-secondary/20"}`}><div className="mb-2 flex items-center justify-between"><Icon className={`h-4 w-4 ${done ? "text-verification" : "text-primary"}`}/><span className="font-mono text-[8px] text-muted-foreground">0{i+1} · {done ? "ACK" : active ? "RUN" : "WAIT"}</span></div><p className="text-[11px] leading-relaxed">{label}</p></div>{i<2 && <div className="relative flex h-6 shrink-0 items-center justify-center sm:h-auto sm:w-8"><ArrowRight className={`h-4 w-4 rotate-90 sm:rotate-0 ${done ? "text-verification" : "text-muted-foreground"}`}/>{running && stage===i && <span className="twin-flow-pulse absolute h-1.5 w-1.5 rounded-full bg-primary"/>}</div>}</div>;
      })}</div>
    </div>)}</div>
    <h4 className="mb-2 mt-4 font-mono text-[10px] text-muted-foreground">EXECUTION LOG · SIMULATED</h4><div aria-label="Live execution log" aria-live="polite" className="max-h-44 overflow-y-auto">{state.logs.length===0 ? <p className="py-3 text-xs text-muted-foreground">Awaiting simulated event…</p> : state.logs.map(log=><div key={log.id} className="flex gap-3 border-b border-border py-2 text-[11px]"><span className="shrink-0 font-mono text-[9px] text-verification">{log.at.toFixed(1)}s</span><p>{log.message}</p></div>)}</div>
  </section>;
}
