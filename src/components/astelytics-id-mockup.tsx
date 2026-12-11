const LANDMARKS = [[50,40],[40,48],[60,48],[36,60],[64,60],[44,58],[56,58],[50,66],[43,76],[57,76],[50,80]];

export function AstelyticsIdMockup() {
  return <div className="relative mx-auto aspect-[9/16] w-full max-w-[200px]" role="img" aria-label="Astelytics ID app preview">
    <div className="absolute inset-0 rounded-[28px] border border-primary/40 bg-linear-to-b from-secondary/70 to-background p-2 shadow-glow">
      <div className="relative h-full overflow-hidden rounded-[22px] border border-border bg-background">
        <div className="mx-auto mt-1.5 h-1.5 w-12 rounded-full bg-secondary" />
        <p className="mt-2 text-center font-mono text-[8px] tracking-widest text-primary">ASTELYTICS ID</p>
        <svg viewBox="0 0 100 120" className="absolute inset-x-0 top-8 mx-auto w-[86%] text-primary" fill="none">
          <ellipse cx="50" cy="60" rx="30" ry="40" stroke="currentColor" strokeWidth="1.2" className="drop-shadow-[0_0_6px_var(--primary)]" />
          <ellipse cx="50" cy="60" rx="35" ry="46" stroke="currentColor" opacity=".2" strokeDasharray="1.5 3" />
          {LANDMARKS.map(([x,y],i) => <circle key={i} cx={x} cy={y} r="1" fill="currentColor" />)}
          <path d="M40 48 50 40 60 48M44 58 50 66 56 58M43 76q7 5 14 0" stroke="currentColor" opacity=".4" strokeWidth=".6" />
          <rect x="22" y="22" width="56" height="1.2" className="fill-verification animate-[sdk-scan_2.4s_ease-in-out_infinite]" />
        </svg>
        <span className="absolute left-2 top-[58%] rounded-full border border-verification/50 bg-background/80 px-1.5 py-0.5 font-mono text-[7px] text-verification">LIVENESS: 99.8%</span>
        <span className="absolute right-2 top-[66%] rounded-full border border-primary/50 bg-background/80 px-1.5 py-0.5 font-mono text-[7px] text-primary">1:1 MATCH</span>
        <span className="absolute bottom-10 left-1/2 -translate-x-1/2 rounded-full border border-primary/40 bg-primary/10 px-1.5 py-0.5 font-mono text-[7px] text-primary">LOCAL SDK</span>
        <div className="absolute inset-x-4 bottom-4 h-1 overflow-hidden rounded-full bg-secondary"><div className="h-full w-4/5 rounded-full bg-linear-to-r from-primary to-verification" /></div>
      </div>
    </div>
    <span className="absolute -right-2 -top-2 rounded-md border border-primary/50 bg-background px-1.5 py-0.5 font-mono text-[8px] text-primary">ANDROID APK</span>
  </div>;
}
