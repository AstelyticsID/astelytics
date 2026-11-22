import city from "@/assets/feed-city.mp4.asset.json";
import terminal from "@/assets/feed-terminal.mp4.asset.json";
import { TrackedShowcase } from "@/components/tracked-showcase";
import { RetailLiveCanvas } from "@/components/retail-live-canvas";
import { UploadedShowcase } from "@/components/uploaded-showcase";
export function DemoFeed({source,epoch,camera,view,onClock}:{source:string;epoch?:number;camera?:string;view?:"boxes"|"thermal";onClock?:((time:number)=>void)|undefined}) {
  const feed = source==="mall" || source==="incident"
    ? <UploadedShowcase kind={source} {...(epoch===undefined?{}:{epoch})} {...(camera===undefined?{}:{camera})} {...(view===undefined?{}:{view})} {...(onClock===undefined?{}:{onClock})}/>
    : source==="retail"
      ? <RetailLiveCanvas {...(epoch===undefined?{}:{epoch})} {...(view===undefined?{}:{view})}/>
      : <TrackedShowcase src={source==="terminal"?terminal.url:city.url} retail={source==="terminal"} {...(epoch===undefined?{}:{epoch})}/>;
  return <div dir="ltr" className="min-w-0">{feed}</div>;
}