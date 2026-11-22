import commandCenter from "@/assets/unified-command-center.mp4.asset.json";

export function UvpShowcase() {
  return <div className="@container relative aspect-video w-full overflow-hidden rounded-lg bg-secondary" aria-label="Unified Visual Platform demonstration">
    <video src={commandCenter.url} autoPlay loop muted playsInline className="absolute inset-0 h-full w-full object-cover" />
    <div className="absolute left-2 top-2 flex max-w-[calc(100%-16px)] flex-wrap items-center gap-2 rounded-sm border border-border bg-background/80 px-2 py-1 font-mono text-[9px] backdrop-blur-md">
      <span className="text-primary">UVP-01 · UNIFIED VISUAL PLATFORM</span><span className="flex items-center gap-1 text-verification"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-verification motion-reduce:animate-none" />LIVE</span>
    </div>
    <div className="absolute inset-x-0 bottom-0 flex flex-wrap gap-x-3 gap-y-0.5 border-t border-border bg-background/80 px-2 py-1.5 font-mono text-[8px] text-foreground backdrop-blur-md">
      <span>Next-Gen VMS: <span className="text-verification">Online</span></span><span>Visual LLM: <span className="text-primary">Active</span></span><span>PSIM / SCADA: <span className="text-verification">Synced</span></span><span>Embedded GIS: <span className="text-primary">Live</span></span><span className="text-muted-foreground">DEMO</span>
    </div>
  </div>;
}