import { useId } from "react";
import portrait from "@/assets/face-samples/portrait-01.jpg.asset.json";

type Kind = "bank" | "government" | "investigation";

function CheckMark({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`} className="text-verification"><circle r="10" className="fill-verification/15" stroke="currentColor" strokeOpacity=".5" /><path d="m-4 0 3 3 5-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></g>;
}

function Focus({ x, y, width, height }: { x: number; y: number; width: number; height: number }) {
  return <path d={`M${x + 12} ${y}h-12v12M${x + width - 12} ${y}h12v12M${x} ${y + height - 12}v12h12M${x + width - 12} ${y + height}h12v-12`} stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />;
}

function BankScreen({ id }: { id: string }) {
  return <>
    <defs><clipPath id={`${id}-portrait`}><rect x="126" y="65" width="148" height="154" rx="6" /></clipPath></defs>
    <image href={portrait.url} x="126" y="65" width="148" height="154" preserveAspectRatio="xMidYMid slice" clipPath={`url(#${id}-portrait)`} />
    <g className="text-primary"><Focus x={147} y={80} width={106} height={114} />
      <path d="m171 117 29-11 29 11-10 25-19 30-19-30Z M171 117l48 25M229 117l-48 25M200 106v66M181 142h38" stroke="currentColor" strokeOpacity=".6" strokeWidth=".8" />
      {[[171,117],[200,106],[229,117],[181,142],[219,142],[200,151],[200,172]].map(([x,y],i) => <circle key={i} cx={x} cy={y} r="2" fill="currentColor" />)}
      <g clipPath={`url(#${id}-portrait)`}><rect x="145" y="80" width="110" height="2" fill="currentColor" className="animate-[sdk-face-pass_4s_ease-in-out_infinite]" /></g>
    </g>
    <rect x="133" y="228" width="134" height="31" rx="6" className="fill-verification/10" />
    <CheckMark x={151} y={244} /><text x="170" y="247" fontSize="10" className="fill-foreground font-mono">LIVENESS · 1:1</text>
  </>;
}

function GovernmentScreen({ id }: { id: string }) {
  return <>
    <rect x="126" y="65" width="148" height="154" rx="6" className="fill-secondary/60" />
    <path d="M128 98h144M128 184h144M151 67v150M249 67v150" stroke="currentColor" strokeOpacity=".08" />
    <Focus x={134} y={93} width={132} height={95} />
    <rect x="141" y="101" width="118" height="79" rx="5" className="fill-card" stroke="currentColor" strokeOpacity=".4" />
    <defs><clipPath id={`${id}-id-photo`}><rect x="149" y="111" width="34" height="42" rx="2" /></clipPath></defs>
    <image href={portrait.url} x="149" y="111" width="34" height="42" preserveAspectRatio="xMidYMid slice" clipPath={`url(#${id}-id-photo)`} />
    <rect x="192" y="111" width="15" height="12" rx="2" className="fill-chart-4/25 stroke-chart-4" /><path d="M197 111v12M202 111v12M192 117h15" className="stroke-chart-4" strokeWidth=".6" />
    <path d="M192 132h54M192 140h44M192 148h49M149 163h97M149 169h97" stroke="currentColor" strokeWidth="2" strokeOpacity=".4" strokeDasharray="3 2" />
    <rect x="134" y="95" width="132" height="2" fill="currentColor" className="animate-[sdk-document-pass_4s_ease-in-out_infinite]" />
    <rect x="133" y="228" width="134" height="31" rx="6" className="fill-verification/10" /><CheckMark x={151} y={244} /><text x="170" y="247" fontSize="10" className="fill-foreground font-mono">ID · OCR · MRZ</text>
  </>;
}

function InvestigationScreen({ id }: { id: string }) {
  return <>
    <defs>{[140,212].map(x => <clipPath key={x} id={`${id}-match-${x}`}><rect x={x} y="71" width="48" height="56" rx="4" /></clipPath>)}</defs>
    {[140,212].map(x => <g key={x}><image href={portrait.url} x={x} y="71" width="48" height="56" preserveAspectRatio="xMidYMid slice" clipPath={`url(#${id}-match-${x})`} /><Focus x={x-2} y={69} width={52} height={60} /></g>)}
    <path d="m194 95 5 5-5 5M201 95l5 5-5 5" stroke="currentColor" strokeWidth="1.5" />
    <rect x="133" y="138" width="134" height="19" rx="4" className="fill-verification/10" /><text x="200" y="151" textAnchor="middle" fontSize="9" className="fill-verification font-mono">1:N · WATCHLIST</text>
    <rect x="126" y="167" width="148" height="91" rx="6" className="fill-secondary/60" />
    <g stroke="currentColor" strokeOpacity=".18" strokeWidth="5"><path d="M127 184h146M127 207h146M127 243h146M151 168v89M188 168v89M243 168v89" /></g>
    <g className="fill-muted"><rect x="158" y="173" width="23" height="24" rx="2" /><rect x="198" y="218" width="34" height="17" rx="2" /><rect x="249" y="216" width="19" height="21" rx="2" /></g>
    <path d="M144 231h28v-31h45v-16h29" stroke="currentColor" strokeWidth="2" strokeDasharray="4 3" className="animate-[sdk-dash_2s_linear_infinite]" />
    <circle cx="144" cy="231" r="4" fill="currentColor" />
    <g transform="translate(246 184)" className="text-destructive"><circle r="14" fill="currentColor" fillOpacity=".12" className="animate-[sdk-blink_3s_ease-in-out_infinite]" /><path d="M0 6s-6-6-6-10a6 6 0 0 1 12 0C6 0 0 6 0 6Z" fill="currentColor" /><circle cy="-4" r="2" className="fill-card" /></g>
  </>;
}

export function SdkScenarioVisual({ kind }: { kind: Kind }) {
  const id = useId().replace(/:/g, "");
  return <div className="relative h-[300px] overflow-hidden border-b border-border bg-background" aria-hidden="true" data-sdk-visual={kind} dir="ltr">
    <svg viewBox="0 0 400 300" className="h-full w-full text-primary" fill="none">
      <path d="M30 62h58M30 238h58M312 62h58M312 238h58" stroke="currentColor" strokeOpacity=".12" />
      <text x="22" y="29" fontSize="9" className="fill-muted-foreground font-mono">{kind === "bank" ? "eKYC / 01" : kind === "government" ? "IDENTITY / 02" : "SEARCH / 03"}</text>
      <text x="378" y="29" textAnchor="end" fontSize="9" className="fill-muted-foreground font-mono">DEMO</text>
      <rect x="113" y="12" width="174" height="276" rx="25" className="fill-secondary" stroke="currentColor" strokeOpacity=".3" />
      <rect x="118" y="17" width="164" height="266" rx="21" className="fill-background" stroke="currentColor" strokeOpacity=".1" />
      <rect x="175" y="21" width="50" height="9" rx="5" className="fill-secondary" />
      <text x="200" y="49" textAnchor="middle" fontSize="11" fontWeight="600" className="fill-foreground">Astelytics ID</text>
      <path d="m133 45-4 4 4 4" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="267" cy="49" r="2" className="fill-verification" />
      {kind === "bank" ? <BankScreen id={id} /> : kind === "government" ? <GovernmentScreen id={id} /> : <InvestigationScreen id={id} />}
      <rect x="178" y="272" width="44" height="3" rx="2" className="fill-muted-foreground/50" />
      <path d="M113 61h-2v22M289 61v28" stroke="currentColor" strokeOpacity=".5" strokeWidth="2" />
    </svg>
  </div>;
}
