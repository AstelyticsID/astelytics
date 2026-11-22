import { Fingerprint, Landmark, ScanFace, ShieldCheck } from "lucide-react";

export function SdkScenarioVisual({ kind }: { kind: "bank" | "government" | "investigation" }) {
  return <div className="relative h-48 overflow-hidden border-b border-border bg-background" aria-hidden="true">
    <svg viewBox="0 0 400 192" className="absolute inset-0 h-full w-full text-primary" fill="none">
      <path d="M0 32H400M0 64H400M0 96H400M0 128H400M0 160H400M40 0V192M80 0V192M120 0V192M160 0V192M200 0V192M240 0V192M280 0V192M320 0V192M360 0V192" stroke="currentColor" opacity=".07" />
      {kind === "bank" ? <>
        <rect x="58" y="35" width="118" height="124" rx="6" className="fill-secondary/30" stroke="currentColor" opacity=".5" />
        <rect x="225" y="35" width="118" height="124" rx="6" className="fill-secondary/30" stroke="currentColor" opacity=".5" />
        {[117,284].map(x => <g key={x}><ellipse cx={x} cy="83" rx="21" ry="27" stroke="currentColor" /><path d={`M${x-34} 139Q${x-34} 113 ${x} 113Q${x+34} 113 ${x+34} 139`} stroke="currentColor" /><path d={`M${x-34} 57v-8h12m44 0h12v8m0 48v8h-12m-44 0h-12v-8`} stroke="currentColor" strokeWidth="2" />{[-8,8].map(dx => <circle key={dx} cx={x+dx} cy="80" r="2" fill="currentColor" />)}<path d={`M${x-7} 95h14`} stroke="currentColor" /></g>)}
        <path d="M181 94h38m-6-6 8 6-8 6" stroke="currentColor" />
      </> : kind === "government" ? <>
        <rect x="44" y="42" width="185" height="114" rx="6" stroke="currentColor" opacity=".5" className="fill-secondary/30" />
        <circle cx="91" cy="86" r="16" stroke="currentColor" /><path d="M66 124q25-37 50 0M136 72h68M136 88h52M136 104h60M136 120h39" stroke="currentColor" opacity=".7" />
        <path d="M244 98h25" stroke="currentColor" strokeDasharray="3 4" /><circle cx="306" cy="98" r="39" stroke="currentColor" opacity=".3" /><circle cx="306" cy="98" r="48" stroke="currentColor" opacity=".15" />
        <path d="m289 96 12 12 22-24" stroke="currentColor" strokeWidth="3" />
      </> : <>
        <path d="M45 45h95v44h87v-35h124M55 153h65v-38h106v39h113M270 30v132M65 30v132" stroke="currentColor" opacity=".17" strokeWidth="8" />
        <path d="m77 139 61-41 62 25 65-56 59 23" stroke="currentColor" strokeWidth="2" strokeDasharray="5 4" />
        {[[77,139],[138,98],[200,123],[265,67],[324,90]].map(([x,y],i) => <g key={x}><circle cx={x} cy={y} r={i===3 ? 14 : 7} stroke="currentColor" opacity=".5" /><circle cx={x} cy={y} r="3" fill="currentColor" /></g>)}
        <rect x="34" y="28" width="88" height="74" rx="4" className="fill-background" stroke="currentColor" opacity=".85" /><ellipse cx="78" cy="60" rx="13" ry="17" stroke="currentColor" /><path d="M58 91q20-26 40 0" stroke="currentColor" />
      </>}
    </svg>
    <div className="absolute left-4 top-3 flex items-center gap-2 font-mono text-[9px] text-primary"><span className="h-1 w-1 rounded-full bg-primary" />{kind === "bank" ? "BIOMETRIC AUTH · 1:1" : kind === "government" ? "DIGITAL IDENTITY · 1:N" : "FACE SEARCH · 1:N"}</div>
    <div className="absolute bottom-3 right-4 text-primary">{kind === "bank" ? <Fingerprint className="h-5 w-5" /> : kind === "government" ? <Landmark className="h-5 w-5" /> : <ScanFace className="h-5 w-5" />}</div>
    <ShieldCheck className="absolute bottom-3 left-4 h-4 w-4 text-primary/60" />
  </div>;
}