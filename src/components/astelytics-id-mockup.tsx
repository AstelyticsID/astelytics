const LANDMARKS = [
  // Eyebrows & eyes
  [36, 46], [42, 44], [46, 46], [54, 46], [58, 44], [64, 46],
  [38, 52], [43, 52], [57, 52], [62, 52],
  // Nose bridge & tip
  [50, 48], [50, 56], [50, 62], [46, 65], [54, 65],
  // Cheekbones
  [32, 60], [68, 60], [36, 70], [64, 70],
  // Mouth & chin
  [41, 74], [50, 73], [59, 74], [50, 78], [50, 88],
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

          {/* Hologram wireframe face */}
          <div className="relative mt-2 w-full flex-1 flex items-center justify-center">
            <svg
              viewBox="0 0 100 120"
              className="mx-auto w-[92%] text-primary"
              fill="none"
            >
              {/* Outer biometric scanner ring */}
              <ellipse
                cx="50"
                cy="60"
                rx="38"
                ry="48"
                stroke="currentColor"
                opacity=".18"
                strokeDasharray="2 4"
              />
              {/* Soft inner hologram glow */}
              <ellipse
                cx="50"
                cy="58"
                rx="26"
                ry="35"
                fill="currentColor"
                opacity=".05"
              />
              {/* Head & jawline contour */}
              <path
                d="M27 48 C27 28, 37 18, 50 18 C63 18, 73 28, 73 48 C73 66, 65 82, 50 92 C35 82, 27 66, 27 48 Z"
                stroke="currentColor"
                strokeWidth="1.2"
                className="drop-shadow-[0_0_5px_var(--primary)]"
              />
              {/* Inner facial mesh (forehead, cheekbones, nose, jaw) */}
              <path
                d="M36 46 L42 44 L46 46 L50 48 L54 46 L58 44 L64 46
                   M32 60 L38 52 L43 52 L50 56 L57 52 L62 52 L68 60
                   M27 48 L32 60 L36 70 L50 88 L64 70 L68 60 L73 48
                   M50 18 L50 48 L50 62 L46 65 L50 67 L54 65 L50 62
                   M36 70 L41 74 L50 73 L59 74 L64 70
                   M41 74 L50 78 L59 74
                   M50 78 L50 92
                   M46 65 L36 70 M54 65 L64 70
                   M43 52 L46 65 M57 52 L54 65"
                stroke="currentColor"
                strokeWidth="0.6"
                opacity=".45"
              />
              {/* Landmark eyes */}
              <ellipse cx="41" cy="52" rx="3.5" ry="1.6" stroke="currentColor" strokeWidth="0.8" opacity=".85" />
              <ellipse cx="59" cy="52" rx="3.5" ry="1.6" stroke="currentColor" strokeWidth="0.8" opacity=".85" />
              {/* Landmark nodes */}
              {LANDMARKS.map(([x, y], i) => (
                <circle key={i} cx={x} cy={y} r="1.15" fill="currentColor" opacity=".9" />
              ))}
              {/* Active laser scan line */}
              <rect
                x="18"
                y="20"
                width="64"
                height="1.4"
                className="fill-verification drop-shadow-[0_0_6px_var(--verification)] animate-[sdk-scan_2.4s_ease-in-out_infinite]"
              />
            </svg>
          </div>

          {/* Badges aligned in a clean row */}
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