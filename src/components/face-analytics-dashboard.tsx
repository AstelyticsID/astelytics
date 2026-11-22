import { useMemo, useState, type ReactNode } from "react";
import { Activity, Camera, ChevronDown, ScanFace, ShieldAlert, Star, Users } from "lucide-react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, XAxis, YAxis } from "recharts";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { faceAnalyticsDemo, FACE_ANALYTICS_CAMERAS, FACE_ANALYTICS_RANGES, type FaceAnalyticsCamera, type FaceAnalyticsRange } from "@/lib/face-analytics-demo";

const chartConfig = {
  all: { label: "All faces", color: "var(--primary)" }, unique: { label: "Unique faces", color: "var(--analytics-blue)" },
  count: { label: "Face events", color: "var(--primary)" },
};
const genderColors = ["var(--primary)", "var(--analytics-blue)", "var(--analytics-slate)"];
const ageColors = ["var(--analytics-blue)", "var(--primary)", "var(--verification)", "var(--warning)", "var(--analytics-slate)"];
const number = (value: number) => value.toLocaleString("en-US");

function ChartPanel({ title, children, control }: { title: string; children: ReactNode; control?: ReactNode }) {
  return <section className="min-w-0 rounded-md border border-border bg-card p-4 sm:p-5"><div className="mb-5 flex flex-wrap items-center justify-between gap-3"><h3 className="text-sm font-semibold">{title}</h3>{control}</div>{children}</section>;
}

export function FaceAnalyticsDashboard({ checks, latency }: { checks: number; latency: number }) {
  const [range, setRange] = useState<FaceAnalyticsRange>("24H");
  const [camera, setCamera] = useState<FaceAnalyticsCamera>("ALL CAMERAS");
  const [series, setSeries] = useState<"ALL" | "UNIQUE" | "BOTH">("BOTH");
  const data = useMemo(() => faceAnalyticsDemo(range, camera), [range, camera]);
  const kpis = [
    { label: "FACE EVENTS", value: number(data.events), note: "Detected in period", tone: "text-primary", icon: ScanFace },
    { label: "UNIQUE FACES", value: number(data.unique), note: "Estimated distinct", tone: "text-analytics-blue", icon: Users },
    { label: "MATCHES", value: number(data.matches), note: "Recognition matches", tone: "text-foreground", icon: Activity },
    { label: "CAMERAS ONLINE", value: `${data.online} / ${data.totalCameras}`, note: `${data.totalCameras - data.online} offline`, tone: "text-verification", icon: Camera },
    { label: "VIP MATCHES", value: number(data.vip), note: "Simulated VIP list", tone: "text-analytics-teal", icon: Star },
    { label: "WATCHLIST MATCHES", value: number(data.watchlist), note: "Simulated watchlist", tone: "text-warning", icon: ShieldAlert },
  ];
  return <div className="space-y-5 p-4 sm:p-6" aria-label="Astelytics Face Analytics" dir="ltr">
    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
      <div className="flex min-w-0 flex-wrap items-center gap-x-5 gap-y-3"><h2 className="flex items-center gap-2 text-lg font-semibold"><span className="h-2 w-2 shrink-0 rounded-full bg-verification" />Astelytics Face Analytics</h2>
        <div className="flex rounded-md border border-border p-0.5" role="group" aria-label="Analytics time range">{FACE_ANALYTICS_RANGES.map(value => <Button key={value} size="sm" variant="ghost" aria-pressed={range === value} onClick={() => setRange(value)} className={`h-7 px-3 font-mono text-[10px] ${range === value ? "bg-primary/15 text-primary hover:bg-primary/15 hover:text-primary" : "text-muted-foreground hover:bg-secondary hover:text-foreground"}`}>{value}</Button>)}</div>
        <Select value={camera} onValueChange={value => { if (value === "ALL CAMERAS" || FACE_ANALYTICS_CAMERAS.some(name => name === value)) setCamera(value as FaceAnalyticsCamera); }}><SelectTrigger aria-label="Analytics camera filter" className="w-48 font-mono text-[10px]"><SelectValue /></SelectTrigger><SelectContent>{["ALL CAMERAS", ...FACE_ANALYTICS_CAMERAS].map(value => <SelectItem key={value} value={value} className="text-xs">{value}</SelectItem>)}</SelectContent></Select>
      </div><span className="rounded-full border border-primary/30 bg-primary/5 px-3 py-1.5 font-mono text-[9px] text-primary">SIMULATED DEMO DATA</span>
    </div>
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">{kpis.map(item => <section key={item.label} className="min-w-0 rounded-md border border-border bg-card/40 p-4" aria-label={item.label}><div className="flex items-start justify-between gap-2"><h3 className="font-mono text-[9px] leading-relaxed text-muted-foreground">{item.label}</h3><item.icon className={`h-3.5 w-3.5 shrink-0 ${item.tone}`} /></div><p className={`mt-3 font-mono text-2xl ${item.tone}`}>{item.value}</p><p className="mt-2 text-[10px] text-muted-foreground">{item.note}</p></section>)}</div>
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.85fr)_minmax(0,1fr)]">
      <ChartPanel title="Face Events Over Time" control={<div role="group" aria-label="Face event series" className="flex gap-1">{(["ALL", "UNIQUE", "BOTH"] as const).map(value => <Button key={value} variant="ghost" size="sm" aria-pressed={series === value} onClick={() => setSeries(value)} className={`h-6 px-2 font-mono text-[9px] ${series === value ? "bg-primary/10 text-primary hover:bg-primary/10 hover:text-primary" : "text-muted-foreground hover:bg-secondary"}`}>{value}</Button>)}</div>}>
        <ChartContainer config={chartConfig} className="h-56 w-full aspect-auto"><AreaChart data={data.trend} margin={{ left: -18, right: 8, top: 8 }} accessibilityLayer><CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" /><XAxis dataKey="label" axisLine={false} tickLine={false} minTickGap={28} tickMargin={10} /><YAxis axisLine={false} tickLine={false} /><ChartTooltip content={<ChartTooltipContent />} />{series !== "UNIQUE" && <Area dataKey="all" type="monotone" stroke="var(--primary)" fill="var(--primary)" fillOpacity={0.1} strokeWidth={2} isAnimationActive={false} />}{series !== "ALL" && <Area dataKey="unique" type="monotone" stroke="var(--analytics-blue)" fill="var(--analytics-blue)" fillOpacity={0.06} strokeWidth={2} isAnimationActive={false} />}</AreaChart></ChartContainer>
        <div className="mt-3 flex justify-center gap-6 font-mono text-[9px]"><span className="flex items-center gap-2 text-primary"><span className="h-1.5 w-3 bg-primary" />ALL FACES</span><span className="flex items-center gap-2 text-analytics-blue"><span className="h-1.5 w-3 bg-analytics-blue" />UNIQUE FACES</span></div>
      </ChartPanel>
      <ChartPanel title="Gender Distribution"><div className="relative"><ChartContainer config={chartConfig} className="h-40 w-full aspect-auto"><PieChart accessibilityLayer><Pie data={data.gender} dataKey="count" nameKey="name" innerRadius={52} outerRadius={73} paddingAngle={3} stroke="var(--background)" isAnimationActive={false}>{data.gender.map((row, index) => <Cell key={row.name} fill={genderColors[index]} />)}</Pie><ChartTooltip content={<ChartTooltipContent nameKey="name" />} /></PieChart></ChartContainer><div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"><p className="font-mono text-xl">{number(data.events)}</p><p className="font-mono text-[8px] text-muted-foreground">FACE EVENTS</p></div></div><div className="mt-3 space-y-2.5">{data.gender.map((row, index) => <div key={row.name} className="flex items-center justify-between font-mono text-[10px]"><span className="flex items-center gap-2 text-muted-foreground"><span className={`h-2 w-2 rounded-sm ${index === 0 ? "bg-primary" : index === 1 ? "bg-analytics-blue" : "bg-analytics-slate"}`} />{row.name}</span><span>{number(row.count)}</span></div>)}</div></ChartPanel>
    </div>
    <div className="grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <ChartPanel title="Top Cameras"><ChartContainer config={chartConfig} className="h-64 w-full aspect-auto"><BarChart data={data.cameras} layout="vertical" margin={{ left: 0, right: 18 }} accessibilityLayer><XAxis type="number" hide /><YAxis type="category" dataKey="name" width={120} axisLine={false} tickLine={false} tick={{ fontSize: 10 }} /><ChartTooltip content={<ChartTooltipContent />} cursor={false} /><Bar dataKey="count" fill="var(--primary)" radius={[0, 3, 3, 0]} maxBarSize={13} isAnimationActive={false} /></BarChart></ChartContainer></ChartPanel>
      <ChartPanel title="Age Groups"><ChartContainer config={chartConfig} className="h-64 w-full aspect-auto"><BarChart data={data.ages} margin={{ left: -18, right: 8 }} accessibilityLayer><CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" /><XAxis dataKey="name" axisLine={false} tickLine={false} tickMargin={10} /><YAxis axisLine={false} tickLine={false} /><ChartTooltip content={<ChartTooltipContent />} cursor={false} /><Bar dataKey="count" radius={[3, 3, 0, 0]} maxBarSize={46} isAnimationActive={false}>{data.ages.map((row, index) => <Cell key={row.name} fill={ageColors[index]} />)}</Bar></BarChart></ChartContainer></ChartPanel>
    </div>
    <ChartPanel title="Live Face Events" control={<span className="font-mono text-[9px] text-primary">{range} · {camera.toUpperCase()}</span>}><div className="max-h-56 overflow-y-auto" role="log" aria-label="Simulated face events">{data.feed.map(event => <div key={event.id} className={`grid grid-cols-[68px_1fr] items-center gap-x-4 gap-y-1 border-t border-border py-3 font-mono text-[10px] sm:grid-cols-[95px_180px_1fr] ${event.match ? "bg-primary/5 text-primary" : "text-muted-foreground"}`}><time className="pl-2">{event.time}</time><span>{event.camera.toUpperCase()}</span><span className="col-start-2 sm:col-start-auto">{event.match ? `MATCH FOUND · Similarity: ${event.similarity}%` : "FACE DETECTED"}</span></div>)}</div></ChartPanel>
    <details className="border-t border-border pt-3 text-[10px] text-muted-foreground"><summary className="flex cursor-pointer list-none items-center gap-2"><ChevronDown className="h-3 w-3" />Real current-session API checks: {checks} · Average successful latency: {latency ? `${latency}ms` : "—"}</summary><p className="mt-2">Current browser session only. Separate from the simulated analytics above.</p></details>
  </div>;
}