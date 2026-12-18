const LANDMARKS = [
  [50, 40], [40, 48], [60, 48], [36, 60], [64, 60],
  [44, 58], [56, 58], [50, 66], [43, 76], [57, 76], [50, 80],
];

export function AstelyticsIdMockup() {
  return (
    <div
      className="relative mx-auto aspect-[9/16] w-full max-w-[210px]"
      role="img"
      aria-label="Astelytics ID app preview"
    >
      <div className="absolute inset-0 rounded-[28px] border border-primary/40 bg-linear-to-b from-secondary/70 to-background p-2 shadow-glow">
        <div className="relative flex h-full flex-col items-center overflow-hidden rounded-[22px] border border-border bg-background px-3 py-3">
          {/* Dynamic island / speaker */}
          <div className="h-1.5 w-12 rounded-full bg-secondary" />
          <p className="mt-2.5 text-center font-mono text-[8px] tracking-widest text-primary">
            ASTELYTICS ID
          </p>

          {/* Face scan oval */}
          <div className="relative mt-2 w-full flex-1">
            <svg
              viewBox="0 0 100 120"
              className="mx-auto w-[84%] text-primary"
              fill="none"
            >
              <ellipse
                cx="50"
                cy="58"
                rx="30"
                ry="40"
                stroke="currentColor"
                strokeWidth="1.2"
                className="drop-shadow-[0_0_6px_var(--primary)]"
              />
              <ellipse
                cx="50"
                cy="58"
                rx="35"
                ry="46"
                stroke="currentColor"
                opacity=".2"
                strokeDasharray="1.5 3"
              />
              {LANDMARKS.map(([x, y], i) => (
                <circle key={i} cx={x} cy={y} r="1" fill="currentColor" />
              ))}
              <path
                d="M40 46 50 38 60 46M44 56 50 64 56 56M43 74q7 5 14 0"
                stroke="currentColor"
                opacity=".4"
                strokeWidth=".6"
              />
              <rect
                x="22"
                y="20"
                width="56"
                height="1.2"
                className="fill-verification animate-[sdk-scan_2.4s_ease-in-out_infinite]"
              />
            </svg>
          </div>

          {/* Badges aligned in a clean row below the oval */}
          <div className="mt-auto flex w-full items-center justify-center gap-1.5 pb-2">
            <span className="whitespace-nowrap rounded-full border border-verification/50 bg-background/90 px-1.5 py-0.5 font-mono text-[6.5px] text-verification">
              LIVENESS: 99.8%
            </span>
            <span className="whitespace-nowrap rounded-full border border-primary/50 bg-background/90 px-1.5 py-0.5 font-mono text-[6.5px] text-primary">
              1:1 MATCH
            </span>
          </div>

          <span className="mb-2.5 rounded-full border border-primary/40 bg-primary/10 px-2 py-0.5 font-mono text-[7px] text-primary">
            LOCAL SDK · APK
          </span>

          {/* Progress bar */}
          <div className="h-1 w-full overflow-hidden rounded-full bg-secondary">
            <div className="h-full w-4/5 rounded-full bg-linear-to-r from-primary to-verification" />
          </div>
        </div>
      </div>
    </div>
  );
}