type Kind = "bank" | "government" | "investigation";

function Pill({ className, children }: { className: string; children: string }) {
  return <span className={`absolute rounded-full border border-primary/40 bg-background/70 px-2 py-0.5 font-mono text-[9px] text-primary backdrop-blur-sm ${className}`}>{children}</span>;
}

const GRID = "M0 24H400M0 48H400M0 72H400M0 96H400M0 120H400M0 144H400M0 168H400M25 0V192M50 0V192M75 0V192M100 0V192M125 0V192M150 0V192M175 0V192M200 0V192M225 0V192M250 0V192M275 0V192M300 0V192M325 0V192M350 0V192M375 0V192";
const MESH = [[0,-30],[-14,-20],[14,-20],[-20,-4],[20,-4],[-9,-6],[9,-6],[0,4],[-10,16],[10,16],[0,22],[-18,10],[18,10]];

function BankArt() {
  return <>
    <svg viewBox="0 0 400 192" className="absolute inset-0 h-full w-full text-primary" fill="none">
      <path d={GRID} stroke="currentColor" opacity=".05" />
      <ellipse cx="200" cy="94" rx="44" ry="58" stroke="currentColor" strokeWidth="1.5" className="drop-shadow-[0_0_8px_var(--primary)]" />
      <ellipse cx="200" cy="94" rx="52" ry="66" stroke="currentColor" opacity=".35" strokeDasharray="2 5" className="origin-center animate-[sdk-spin_14s_linear_infinite] [transform-box:fill-box]" />
      <path d="M138 28h-12v12M262 28h12v12M138 160h-12v-12M262 160h12v-12" stroke="currentColor" strokeWidth="2.5" />
      {MESH.map(([x,y],i) => <circle key={i} cx={200+x!} cy={94+y!} r="1.8" fill="currentColor" className="animate-[sdk-blink_1.8s_ease-in-out_infinite]" style={{ animationDelay: `${i * 0.12}s` }} />)}
      <path d="M186 74 200 64 214 74M180 90 191 88M209 88 220 90M200 88v12M190 110q10 6 20 0M182 104l8 6M218 104l-8 6" stroke="currentColor" opacity=".45" />
      <rect x="150" y="30" width="100" height="2" className="fill-verification animate-[sdk-sweep_2.8s_ease-in-out_infinite]" />
    </svg>
    <Pill className="right-4 top-10 !border-verification/50 !text-verification">PAD L2 Liveness ✓</Pill>
    <Pill className="bottom-10 left-4">Tx Approved · 99.9%</Pill>
  </>;
}

function GovernmentArt() {
  return <>
    <svg viewBox="0 0 400 192" className="absolute inset-0 h-full w-full text-primary" fill="none">
      <defs><pattern id="sec-grid" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M0 5q2.5-4 5 0t5 0" stroke="currentColor" opacity=".14" /></pattern></defs>
      <rect x="80" y="30" width="240" height="140" rx="10" className="fill-secondary/40" stroke="currentColor" strokeOpacity=".55" />
      <rect x="80" y="30" width="240" height="140" rx="10" fill="url(#sec-grid)" />
      <defs><linearGradient id="holo" x1="0" x2="1"><stop offset="0" stopColor="currentColor" stopOpacity="0" /><stop offset=".5" stopColor="currentColor" stopOpacity=".35" /><stop offset="1" stopColor="currentColor" stopOpacity="0" /></linearGradient><clipPath id="card-clip"><rect x="80" y="30" width="240" height="140" rx="10" /></clipPath></defs>
      <g clipPath="url(#card-clip)"><rect x="40" y="30" width="40" height="140" fill="url(#holo)" className="animate-[sdk-beam_3.2s_ease-in-out_infinite]" /></g>
      <rect x="96" y="46" width="62" height="78" rx="4" stroke="currentColor" />
      <ellipse cx="127" cy="78" rx="13" ry="17" stroke="currentColor" opacity=".8" /><path d="M105 122q22-28 44 0" stroke="currentColor" opacity=".8" />
      <path d="M92 42h8M92 42v8M162 42h-8M162 42v8M92 128h8M92 128v-8M162 128h-8M162 128v-8" stroke="currentColor" strokeWidth="2" />
      <rect x="176" y="50" width="30" height="24" rx="4" stroke="currentColor" className="fill-primary/10 animate-[sdk-blink_1.4s_ease-in-out_infinite]" /><path d="M176 62h30M191 50v24M184 50v6M198 68v6" stroke="currentColor" opacity=".7" />
      <path d="M220 56h80M220 70h64M176 88h124M176 102h96M176 116h110" stroke="currentColor" opacity=".45" strokeWidth="3" strokeLinecap="round" />
      <text x="96" y="148" className="fill-current font-mono" fontSize="8.5" opacity=".75">P&lt;ASTDOE&lt;&lt;JANE&lt;MARIE&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;</text>
      <text x="96" y="160" className="fill-current font-mono" fontSize="8.5" opacity=".75">X8429113&lt;7AST9001014F3012318&lt;&lt;&lt;&lt;</text>
    </svg>
    <span className="absolute right-4 top-3 flex items-center gap-1.5 rounded-full border border-verification/50 bg-background/75 px-2 py-0.5 font-mono text-[9px] text-verification backdrop-blur-sm"><svg viewBox="0 0 12 12" className="h-3 w-3" fill="none"><path d="M6 1 10.5 2.6v3.2C10.5 8.6 8.6 10.4 6 11 3.4 10.4 1.5 8.6 1.5 5.8V2.6Z" stroke="currentColor" /><path d="m4 6 1.4 1.4L8 4.8" stroke="currentColor" /></svg>ID Verified · &lt; 0.4s</span>
  </>;
}

const NODES = [{ id: "CAM-04", x: 72, y: 140 }, { id: "CAM-12", x: 190, y: 82 }, { id: "CAM-19", x: 300, y: 128 }];
function InvestigationArt() {
  return <>
    <svg viewBox="0 0 400 192" className="absolute inset-0 h-full w-full text-primary" fill="none">
      <path d={GRID} stroke="currentColor" opacity=".05" />
      <path d="M0 58h400M0 110h400M0 160h400M48 0v192M130 0v192M240 0v192M342 0v192" stroke="currentColor" opacity=".13" strokeWidth="9" />
      <g className="origin-center animate-[sdk-spin_6s_linear_infinite]" style={{ transformOrigin: "190px 82px" }}><path d="M190 82 L190 -40 A122 122 0 0 1 296 21 Z" fill="currentColor" opacity=".08" /></g>
      <circle cx="190" cy="82" r="60" stroke="currentColor" opacity=".12" /><circle cx="190" cy="82" r="110" stroke="currentColor" opacity=".08" />
      <path d="M72 140 130 110 190 82 240 110 300 128" stroke="currentColor" strokeWidth="2.5" strokeDasharray="6 5" className="drop-shadow-[0_0_6px_var(--primary)] animate-[sdk-dash_1.6s_linear_infinite]" />
      {NODES.map((node, i) => <g key={node.id}>
        <circle cx={node.x} cy={node.y} r="12" stroke="currentColor" opacity=".5" className="origin-center animate-ping [transform-box:fill-box]" style={{ animationDuration: `${2 + i * 0.4}s` }} />
        <circle cx={node.x} cy={node.y} r="5" className={i === 2 ? "fill-destructive" : "fill-primary"} />
        <text x={node.x - 16} y={node.y - 12} className="fill-current font-mono" fontSize="8">{node.id}</text>
      </g>)}
    </svg>
    <div className="absolute left-4 top-8 w-32 rounded-md border border-destructive/50 bg-background/80 p-2 backdrop-blur-sm">
      <div className="flex items-center gap-2"><svg viewBox="0 0 24 28" className="h-7 w-6 shrink-0 text-destructive" fill="none"><ellipse cx="12" cy="10" rx="6" ry="7.5" stroke="currentColor" /><path d="M2 27q10-12 20 0" stroke="currentColor" /></svg><span className="font-mono text-[9px] leading-tight text-destructive">98.7% Match<br />· Alert</span></div>
      <span className="mt-1 block font-mono text-[8px] text-muted-foreground">WATCHLIST · 3 SIGHTINGS</span>
    </div>
  </>;
}

export function SdkScenarioVisual({ kind }: { kind: Kind }) {
  return <div className="relative h-48 overflow-hidden border-b border-border bg-[radial-gradient(ellipse_at_center,color-mix(in_oklab,var(--primary)_12%,transparent),transparent_70%)] bg-background" aria-hidden="true">
    {kind === "bank" ? <BankArt /> : kind === "government" ? <GovernmentArt /> : <InvestigationArt />}
    <div className="absolute left-4 top-3 flex items-center gap-2 font-mono text-[9px] text-primary"><span className="h-1 w-1 rounded-full bg-primary" />{kind === "bank" ? "eKYC · 1:1" : kind === "government" ? "DIGITAL IDENTITY · 1:N" : "GEO-TRACKING · 1:N"}</div>
  </div>;
}
