import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import trafficAsset from "@/assets/traffic-control.mp4.asset.json";
import { trafficScene } from "@/lib/traffic-demo";

export function TrafficShowcase() {
  const [time, setTime] = useState(0);
  const scene = trafficScene(time);
  return <div className="traffic-showcase @container relative aspect-video w-full overflow-hidden bg-secondary" data-traffic-scene={scene.key}>
    <video className="absolute inset-0 h-full w-full object-cover" src={trafficAsset.url} autoPlay loop muted playsInline onTimeUpdate={event => setTime(event.currentTarget.currentTime)} aria-label="Recorded intersection and multi-lane traffic footage" />
    <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-2 font-mono text-[10px] leading-[14px] sm:p-3">
      <div><div className="mb-2 w-fit rounded-sm border border-border bg-background/85 px-2 py-1 text-primary">{scene.camera} · DEMO</div>
        <div role="status" className="traffic-alert flex items-start gap-2 rounded-sm border border-warning/50 bg-background/90 px-2 py-2 text-warning"><AlertTriangle className="h-3.5 w-3.5 shrink-0 animate-pulse motion-reduce:animate-none" /><span>{scene.alert}</span></div></div>
      <div className="grid gap-1"><div className="traffic-telemetry grid gap-1">{scene.telemetry.map(line => <span key={line} className="w-fit max-w-full rounded-sm border border-border bg-background/90 px-2 py-1 text-primary">{line}</span>)}</div><span className="w-fit bg-background/90 px-2 py-1 text-muted-foreground">RECORDED FOOTAGE · SIMULATED DETECTIONS</span></div>
    </div>
  </div>;
}