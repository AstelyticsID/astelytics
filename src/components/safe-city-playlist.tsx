import { useCallback, useState } from "react";
import terminal from "@/assets/feed-terminal.mp4.asset.json";
import city from "@/assets/feed-city.mp4.asset.json";
import { TrackedShowcase } from "@/components/tracked-showcase";
import { Button } from "@/components/ui/button";
import { SAFE_CITY_SCENES, nextSafeCityScene, type SafeCityScene } from "@/lib/safe-city-playlist";

export function SafeCityPlaylist() {
  const [scene, setScene] = useState<SafeCityScene>("terminal");
  const advance = useCallback(() => setScene(current => nextSafeCityScene(current)), []);
  return <div className="safe-city-playlist @container relative aspect-video w-full overflow-hidden rounded-lg bg-secondary" data-safe-city-scene={scene} dir="ltr">
    <TrackedShowcase key={scene} src={scene === "terminal" ? terminal.url : city.url} retail={scene === "terminal"} fullClip onEnded={advance} />
    <div className="absolute left-2 right-2 top-2 z-10 flex items-stretch gap-1.5" role="group" aria-label="Safe City scenes">
      {SAFE_CITY_SCENES.map(item => <Button key={item.key} variant="ghost" aria-pressed={scene === item.key} onClick={() => setScene(item.key)} className={`h-auto min-h-8 min-w-0 flex-1 whitespace-normal rounded-sm border bg-background/85 px-2 py-1.5 font-mono text-[9px] leading-3 backdrop-blur-md @min-[560px]:flex-none @min-[560px]:text-[10px] ${scene === item.key ? "border-primary/60 text-primary" : "border-border text-muted-foreground"}`}>{item.label}</Button>)}
    </div>
    <span className="pointer-events-none absolute bottom-2 right-2 rounded-sm bg-background/85 px-1.5 py-1 font-mono text-[8px] text-muted-foreground">RECORDED DEMO</span>
  </div>;
}