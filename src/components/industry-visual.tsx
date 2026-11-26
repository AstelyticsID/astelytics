import type { IndustryKey } from "@/lib/industries";

/** Decorative animated HUD stage per industry; illustrative only, not live data. */
export function IndustryVisual({ industry }: { industry: IndustryKey }) {
  return (
    <svg viewBox="0 0 400 200" className="ind-stage h-full w-full text-primary" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
      <defs>
        <pattern id="ind-grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="currentColor" strokeOpacity=".08" /></pattern>
        <radialGradient id="ind-heat"><stop offset="0" stopColor="currentColor" stopOpacity=".7" /><stop offset="1" stopColor="currentColor" stopOpacity="0" /></radialGradient>
        <linearGradient id="ind-beam" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="currentColor" stopOpacity="0" /><stop offset="1" stopColor="currentColor" stopOpacity=".55" /></linearGradient>
      </defs>
      <rect width="400" height="200" fill="url(#ind-grid)" />
      <g fill="none" stroke="currentColor" strokeWidth="1.2">{SCENES[industry]}</g>
    </svg>
  );
}

const box = (x: number, y: number, w: number, h: number, cls = "ind-pulse") => (
  <g className={cls}><path d={`M${x} ${y + 8}V${y}H${x + 8}M${x + w - 8} ${y}H${x + w}V${y + 8}M${x + w} ${y + h - 8}V${y + h}H${x + w - 8}M${x + 8} ${y + h}H${x}V${y + h - 8}`} strokeWidth="1.6" /></g>
);

const SCENES: Record<IndustryKey, React.ReactNode> = {
  cities: <>
    <path d="M10 180V130h30v-30h25v50h20V90h30v90M135 180V110h25v-20h30v90h15V120h35v60M260 180V100h30v80h20V130h30v-30h30v80" strokeOpacity=".6" />
    <path d="M10 180H390" />
    <g className="ind-sweep" style={{ transformOrigin: "120px 40px" }}><path d="M120 40L60 150A70 70 0 0 0 180 150Z" fill="url(#ind-beam)" stroke="none" /></g>
    <g className="ind-sweep ind-rev" style={{ transformOrigin: "300px 30px" }}><path d="M300 30L250 140A60 60 0 0 0 350 140Z" fill="url(#ind-beam)" stroke="none" /></g>
    <g className="ind-move">{box(70, 150, 22, 28)}</g>
    <g className="ind-move ind-slow">{box(240, 152, 34, 24)}</g>
  </>,
  banking: <>
    <ellipse cx="200" cy="100" rx="55" ry="72" strokeOpacity=".7" />
    <path d="M150 80Q200 60 250 80M145 110Q200 125 255 110M200 28V172M170 35Q160 100 170 165M230 35Q240 100 230 165" strokeOpacity=".4" />
    <path d="M178 92h12M210 92h12M195 120h10M185 140q15 8 30 0" />
    {([[160,75],[240,75],[200,100],[170,140],[230,140],[200,40]] as const).map(([x,y],i)=><circle key={i} cx={x} cy={y} r="3.5" fill="currentColor" className="ind-pulse" style={{ animationDelay: `${i*0.25}s` }} />)}
    <g className="ind-scan"><path d="M120 30H280" strokeWidth="2" /><rect x="120" y="30" width="160" height="14" fill="url(#ind-beam)" stroke="none" transform="rotate(180 200 37)" /></g>
    <text x="300" y="60" className="ind-txt" fill="currentColor" stroke="none">LIVENESS</text><text x="300" y="76" className="ind-txt ind-pulse" fill="currentColor" stroke="none">PASS ●</text>
  </>,
  telecom: <>
    <rect x="40" y="55" width="120" height="80" rx="6" strokeOpacity=".7" /><circle cx="75" cy="92" r="16" strokeOpacity=".6" /><path d="M100 80h45M100 92h35M100 104h45M55 120h90" strokeOpacity=".5" />
    <g className="ind-spin" style={{ transformOrigin: "300px 95px" }}><circle cx="300" cy="95" r="52" strokeDasharray="14 8" /></g>
    <circle cx="300" cy="95" r="36" strokeOpacity=".5" /><circle cx="300" cy="95" r="22" className="ind-ping" style={{ transformOrigin: "300px 95px" }} />
    <path d="M160 85C210 70 220 70 248 85M160 105C210 120 220 120 248 105" className="ind-dash" strokeDasharray="6 6" />
    <path d="M290 95l7 7 14-15" strokeWidth="2.5" />
  </>,
  retail: <>
    <path d="M30 30H370V170H30ZM30 100H140M200 30V100M260 100H370M140 100V170" strokeOpacity=".5" />
    <circle cx="95" cy="65" r="34" fill="url(#ind-heat)" stroke="none" className="ind-breathe" style={{ transformOrigin: "95px 65px" }} />
    <circle cx="300" cy="140" r="40" fill="url(#ind-heat)" stroke="none" className="ind-breathe" style={{ transformOrigin: "300px 140px", animationDelay: "1s" }} />
    <circle cx="230" cy="60" r="22" fill="url(#ind-heat)" stroke="none" className="ind-breathe" style={{ transformOrigin: "230px 60px", animationDelay: ".5s" }} />
    {[0,1,2,3,4].map(i=><circle key={i} cx={160 + i*0} cy="135" r="4" fill="currentColor" className="ind-queue" style={{ animationDelay: `${i*0.6}s` }} />)}
    <path d="M150 115h40v40h-40z" strokeDasharray="3 3" /><text x="152" y="112" className="ind-txt" fill="currentColor" stroke="none">QUEUE 04</text>
  </>,
  airports: <>
    <path d="M20 150H380M20 170H380" strokeOpacity=".5" /><path d="M40 160H360" strokeDasharray="14 10" className="ind-dash" />
    <path d="M60 40H340V100H60Z" strokeOpacity=".6" /><path d="M120 40V100M200 40V100M280 40V100" strokeOpacity=".3" />
    <path d="M90 70H310" className="ind-dash" strokeDasharray="4 8" />
    {[90,160,240,310].map((x,i)=><circle key={x} cx={x} cy="70" r="6" className="ind-pulse" style={{ animationDelay: `${i*0.3}s` }} />)}
    <g className="ind-move"><path d="M30 155l20 0 8-6 4 0-4 6 14 0 4-4 3 0-2 5 2 5-3 0-4-4-14 0 4 6-4 0-8-6-20 0z" fill="currentColor" /></g>
    <text x="300" y="125" className="ind-txt ind-pulse" fill="currentColor" stroke="none">FAILOVER ● OK</text>
  </>,
  border: <>
    {[80,160,240,320].map(x=><path key={x} d={`M${x} 30V170`} strokeOpacity=".5" />)}
    <path d="M80 30H320" strokeOpacity=".5" />
    <g className="ind-scan"><rect x="80" y="40" width="80" height="20" fill="url(#ind-beam)" stroke="none" /><path d="M80 60H160" strokeWidth="2" /></g>
    {box(180, 120, 100, 34)}<text x="192" y="142" className="ind-txt" fill="currentColor" stroke="none">GE·482·KT</text>
    <rect x="330" y="80" width="40" height="40" rx="4" /><path d="M342 80v-10a8 8 0 0 1 16 0v10" /><circle cx="350" cy="100" r="4" fill="currentColor" className="ind-pulse" />
  </>,
  energy: <>
    <path d="M40 170V90l40-20v100M80 170V60h40v110M150 170V110l30-20 30 20v60M240 170V40h12v130M280 170V100h80v70M280 120h80M280 140h80" strokeOpacity=".6" />
    <path d="M20 170H380" />
    <circle cx="246" cy="40" r="22" fill="url(#ind-heat)" stroke="none" className="ind-breathe" style={{ transformOrigin: "246px 40px" }} />
    <circle cx="246" cy="40" r="10" className="ind-ping" style={{ transformOrigin: "246px 40px" }} />
    <path d="M120 120C170 120 200 150 280 150" className="ind-dash" strokeDasharray="5 6" />
    <path d="M10 30H120" className="ind-dash" strokeDasharray="2 4" /><text x="10" y="22" className="ind-txt" fill="currentColor" stroke="none">TELEMETRY</text>
  </>,
  manufacturing: <>
    <path d="M30 30H370V170H30Z" strokeOpacity=".5" /><path d="M30 100H370M150 30V170M260 30V170" strokeOpacity=".25" />
    <rect x="50" y="45" width="70" height="40" strokeOpacity=".6" /><rect x="280" y="115" width="70" height="40" strokeOpacity=".6" />
    <circle cx="205" cy="65" r="30" strokeDasharray="6 4" className="ind-spin" style={{ transformOrigin: "205px 65px" }} />
    <circle cx="205" cy="65" r="30" className="ind-ping" style={{ transformOrigin: "205px 65px" }} />
    <g className="ind-move"><rect x="40" y="128" width="26" height="16" rx="2" fill="currentColor" fillOpacity=".4" /></g>
    <g className="ind-move ind-slow ind-rev"><rect x="200" y="132" width="20" height="12" rx="2" fill="currentColor" fillOpacity=".7" /></g>
  </>,
  hospitality: <>
    <path d="M110 180V30H290V180" strokeOpacity=".7" />
    {[60,90,120,150].map(y=><path key={y} d={`M110 ${y}H290`} strokeOpacity=".35" />)}
    {[0,1,2,3].map(i=><rect key={i} x="300" y={38 + i*30} height="14" width="60" fill="currentColor" fillOpacity=".55" stroke="none" className="ind-bar" style={{ animationDelay: `${i*0.4}s`, transformOrigin: `300px ${45 + i*30}px` }} />)}
    <path d="M190 150v30M210 150v30" strokeWidth="2" /><circle cx="200" cy="165" r="8" className="ind-ping" style={{ transformOrigin: "200px 165px" }} />
    <path d="M20 165H100" className="ind-dash" strokeDasharray="4 5" /><text x="20" y="155" className="ind-txt" fill="currentColor" stroke="none">ACCESS</text>
  </>,
  infrastructure: <>
    <circle cx="200" cy="100" r="60" strokeDasharray="10 6" className="ind-spin" style={{ transformOrigin: "200px 100px" }} />
    <circle cx="200" cy="100" r="16" fill="currentColor" fillOpacity=".3" />
    {([[60,40],[60,160],[340,40],[340,160],[200,20]] as const).map(([x,y],i)=><g key={i}><path d={`M200 100L${x} ${y}`} className="ind-dash" strokeDasharray="5 6" strokeOpacity=".7" /><rect x={x-8} y={y-8} width="16" height="16" className="ind-pulse" style={{ animationDelay: `${i*0.3}s` }} /></g>)}
    <text x="250" y="190" className="ind-txt" fill="currentColor" stroke="none">REDUNDANCY 2N</text>
  </>,
};
