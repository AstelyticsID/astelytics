import { useEffect, useState } from "react";
import { Activity, ArrowRight, Car, Download, Search, TrafficCone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import trafficAsset from "@/assets/traffic-control.mp4.asset.json";
import { TRAFFIC_PERIODS, TRAFFIC_FILTERS, VEHICLE_COLORS, trafficDashboard, trafficLive, TRAFFIC_EVIDENCE, filterTrafficEvidence, trafficCsv, type TrafficPeriod, type TrafficFilter, type TrafficEvidence } from "@/lib/traffic-demo";
import { useI18n } from "@/lib/i18n";

const format = (n: number) => n.toLocaleString("en-US");

function EvidenceCapture({ row }: { row: TrafficEvidence }) {
  const violation = row.filter !== "LPR & Attributes";
  return <div className={`traffic-capture traffic-crop-${row.crop} relative aspect-video overflow-hidden bg-secondary`}>
    <video className="traffic-crop-video" src={trafficAsset.url} autoPlay muted playsInline preload="metadata" aria-label={`Recorded vehicle crop for illustrative record ${row.plate}`} onLoadedMetadata={event => { event.currentTarget.currentTime = 10; }} onTimeUpdate={event => { if (event.currentTarget.currentTime >= 12 || event.currentTarget.currentTime < 9) event.currentTarget.currentTime = 10; }} />
    <div className={`absolute inset-[18%] rounded-sm border-2 ${violation ? "border-destructive" : "border-primary"}`} />
    <span className={`absolute bottom-2 left-2 rounded-sm bg-background/90 px-2 py-1 font-mono text-[10px] ${violation ? "text-destructive" : "text-primary"}`}>{row.plate} · SAMPLE</span>
    <span className="absolute right-2 top-2 bg-background/90 px-1 text-[9px] text-muted-foreground">RECORDED CROP</span>
  </div>;
}

function TrafficCharts({ period, time }: { period: TrafficPeriod; time: number }) {
  const data = trafficDashboard(period,time);
  const peak = Math.max(...data.points.map(point => point.volume));
  const step = 640 / data.points.length;
  const line = data.points.map((point, i) => `${40 + step * (i + .5)},${190 - point.congestion * 1.6}`).join(" ");
  return <>
    <section className="min-w-0 border-b border-border pb-5"><div className="flex flex-wrap items-start justify-between gap-2"><div><h3 className="font-semibold">Traffic Volume & Congestion</h3><p className="mt-1 text-xs text-muted-foreground">{period === "Today" ? "Hourly corridor flow" : period === "This Week" ? "Daily corridor flow" : "Four-day corridor intervals"}</p></div><div className="flex gap-4 text-[10px]"><span className="text-primary">■ Vehicle flow</span><span className="text-warning">● Congestion index</span></div></div>
      <svg key={period} viewBox="0 0 720 240" className="mt-4 w-full" role="img" aria-label={`${period} vehicle volume and congestion curve`}>
        {[0,25,50,75,100].map(value => <g key={value}><line x1="40" x2="680" y1={190-value*1.6} y2={190-value*1.6} className="stroke-border" /><text x="686" y={194-value*1.6} className="fill-muted-foreground text-[10px]">{value}%</text></g>)}
        {data.points.map((point, i) => <g key={point.label}><rect x={40+step*i+step*.2} y={190-point.volume/peak*145} width={step*.6} height={point.volume/peak*145} rx="2" className="dashboard-bar fill-primary/65"><title>{point.label}: {format(point.volume)} vehicles · {point.congestion}% congestion</title></rect><text x={40+step*(i+.5)} y="216" textAnchor="middle" className="fill-muted-foreground text-[10px]">{point.label}</text></g>)}
        <polyline points={line} fill="none" strokeWidth="3" className="stroke-warning" />{data.points.map((point,i)=><circle key={point.label} cx={40+step*(i+.5)} cy={190-point.congestion*1.6} r="4" className="fill-warning"><title>{point.congestion}% congestion</title></circle>)}
      </svg>
    </section>
    <div className="grid min-w-0 gap-7 lg:grid-cols-2">
      <section><h3 className="mb-4 font-semibold">Violation Breakdown</h3>{data.breakdown.map((item,i)=><div key={item.label} className="mb-4"><div className="flex justify-between gap-3 text-xs"><span>{item.label}</span><span className="shrink-0 text-muted-foreground">{item.value}% · {format(item.count)}</span></div><svg viewBox="0 0 100 3" className="mt-2 h-2 w-full" preserveAspectRatio="none" aria-hidden="true"><rect width="100" height="3" className="fill-secondary" /><rect width={item.value} height="3" className={i===0?"fill-destructive":i===1?"fill-warning":"fill-primary"}/></svg></div>)}</section>
      <section><h3 className="mb-4 font-semibold">Vehicle Classification & Color Distribution</h3><div className="grid grid-cols-2 gap-3">{data.classes.map(item=><div key={item.label} className="border-l-2 border-primary pl-3"><p className="text-[11px] text-muted-foreground">{item.label}</p><p className="mt-1 text-sm font-semibold">{item.value}% <span className="font-normal text-muted-foreground">· {format(item.count)}</span></p></div>)}</div><div className="mt-4 flex flex-wrap gap-2">{VEHICLE_COLORS.map((color,i)=><span key={color} className="inline-flex items-center gap-1.5 rounded-sm border border-border px-2 py-1 text-[10px]"><span className={`traffic-color traffic-color-${i} h-2 w-2 rounded-full border border-border`}/>{color}</span>)}</div></section>
    </div>
  </>;
}

function ReportBody() {
  const [period, setPeriod] = useState<TrafficPeriod>("Today");
  const [filter, setFilter] = useState<TrafficFilter>("All Detections");
  const [search, setSearch] = useState("");
  const [time,setTime] = useState(0);
  useEffect(()=>{ const start=performance.now();const timer=window.setInterval(()=>setTime((performance.now()-start)/1000),500);return()=>window.clearInterval(timer); },[]);
  const data = trafficDashboard(period,time), live=trafficLive(time);
  const rows = filterTrafficEvidence(search, filter);
  function exportCsv() {
    const url = URL.createObjectURL(new Blob([trafficCsv(rows, period)], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url; link.download = `astelytics-traffic-${period.toLowerCase().replaceAll(" ","-")}.csv`;
    document.body.appendChild(link); link.click(); link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return <div className="grid min-w-0 gap-6">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3"><span className="flex items-center gap-2 font-mono text-[10px] text-verification"><Activity className="h-4 w-4"/>SIMULATED CORRIDOR PULSE · {Math.floor(time)}s</span><span className="font-mono text-[10px] text-primary">{live.flow} vehicles/min · {live.speed} km/h · {live.density}% density</span></div>
    <div className="flex flex-wrap justify-between gap-3"><div role="group" aria-label="Traffic report timeframe" className="flex flex-wrap gap-2">{TRAFFIC_PERIODS.map(value=><Button key={value} size="sm" variant={value===period?"default":"outline"} aria-pressed={value===period} onClick={()=>setPeriod(value)}>{value}</Button>)}</div><Button size="sm" variant="outline" onClick={exportCsv}><Download className="h-4 w-4"/>Export CSV Report</Button></div>
    <div className="grid grid-cols-2 gap-4 border-y border-border py-5 lg:grid-cols-4">{[
      ["Total Vehicles Counted",format(data.vehicles),period],
      ["LPR / ANPR Plates Read",format(data.plates),"99.4% read rate"],
      ["Violations Detected",format(data.violations),"Speeding · Parking · Wrong Way"],
      ["Avg Corridor Speed",`${data.speed} km/h`,`Congestion index: ${data.congestion}%`],
    ].map(([label,value,detail])=><div key={label} className="min-w-0"><p className="text-[10px] uppercase text-muted-foreground">{label}</p><p className="mt-2 min-h-7 break-words font-mono text-xl font-semibold tabular-nums text-primary" data-traffic-kpi={label}><span key={value} className="dashboard-number">{value}</span></p><p className="mt-1 text-[10px] text-muted-foreground">{detail}</p></div>)}</div>
    <p className="-mt-3 text-xs text-muted-foreground">Peak Congestion: 18:00–19:30 · {period === "Today" ? "Updating simulated totals" : "Historical snapshot"}</p>
    <TrafficCharts period={period} time={time}/>
    <section className="min-w-0 border-t border-border pt-5"><h3 className="font-semibold">Live LPR & Violation Evidence Feed</h3><p className="mt-1 text-[11px] text-muted-foreground">Recorded video crops · Illustrative plates, attributes and events, not measured detections. Sample evidence is shared across periods.</p>
      <label className="relative mt-4 block"><Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground"/><input aria-label="Search license plate, make, or violation" placeholder="Search license plate, make, or violation..." value={search} onChange={event=>setSearch(event.target.value)} className="h-10 w-full rounded-md border border-input bg-background pl-10 pr-3 text-sm outline-none focus:ring-1 focus:ring-ring"/></label>
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Traffic evidence filters">{TRAFFIC_FILTERS.map(value=><Button key={value} variant={value===filter?"default":"outline"} size="sm" aria-pressed={value===filter} onClick={()=>setFilter(value)}>{value}</Button>)}</div>
      <p className="my-3 text-xs text-muted-foreground" role="status">{rows.length} sample records · CSV exports current results</p>
      {rows.length===0 ? <div className="border-y border-border py-10 text-center"><Car className="mx-auto mb-3 h-6 w-6 text-muted-foreground"/><p>No matching records</p><Button variant="ghost" className="mt-2" onClick={()=>{setSearch("");setFilter("All Detections");}}>Clear filters</Button></div> : <>
        <div className="grid min-w-0 gap-4 sm:grid-cols-2 lg:grid-cols-3">{rows.map(row=><article key={row.id} className={`min-w-0 overflow-hidden rounded-md border transition-colors ${TRAFFIC_EVIDENCE[live.sampleIndex]?.id === row.id ? "border-verification" : "border-border"}`}><EvidenceCapture row={row}/><div className="p-3"><div className="flex items-center justify-between gap-2"><h4 className="font-mono text-sm font-semibold text-primary">{row.plate}</h4><span className="text-[10px] text-muted-foreground">{row.type}</span></div><p className="mt-1 text-xs">{row.make} · {row.color}</p><p className="mt-2 text-xs text-muted-foreground">{row.speed}</p><p className={`mt-1 text-xs ${row.filter==="LPR & Attributes"?"text-verification":"text-warning"}`}>{row.event}</p><p className="mt-2 text-[10px] text-muted-foreground">{row.camera}</p></div></article>)}</div>
        <h4 className="mb-3 mt-6 font-semibold">Detailed Vehicle Report</h4><div className="max-w-full overflow-x-auto"><table className="w-full min-w-[850px] text-left text-xs"><thead className="border-y border-border text-muted-foreground"><tr>{["Plate","Make / Model / Color","Type","Speed","Event","Camera"].map(label=><th key={label} className="px-3 py-3 font-medium">{label}</th>)}</tr></thead><tbody>{rows.map(row=><tr key={row.id} className="border-b border-border"><td className="whitespace-nowrap px-3 py-3 font-mono text-primary">{row.plate}</td><td className="px-3 py-3">{row.make} · {row.color}</td><td className="px-3 py-3">{row.type}</td><td className="px-3 py-3">{row.speed}</td><td className="px-3 py-3">{row.event}</td><td className="px-3 py-3">{row.camera}</td></tr>)}</tbody></table></div>
      </>}
    </section>
  </div>;
}

export function TrafficDashboard() {
  const [open,setOpen]=useState(false);
  const { t } = useI18n();
  return <Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild><Button variant="outline" className="mt-5 h-auto whitespace-normal border-primary/40 py-3 text-primary hover:shadow-glow"><TrafficCone/>{t("cta.traffic")}<ArrowRight className="rtl:rotate-180"/></Button></DialogTrigger><DialogContent className="dark max-h-[90dvh] w-[calc(100%-24px)] max-w-6xl overflow-x-hidden overflow-y-auto bg-background text-foreground"><DialogHeader className="pr-6"><DialogTitle>Astelytics Traffic Control & ITS Report</DialogTitle><DialogDescription>SIMULATED ITS ANALYTICS · RECORDED FOOTAGE · DEMO DATA</DialogDescription></DialogHeader>{open&&<ReportBody/>}</DialogContent></Dialog>;
}