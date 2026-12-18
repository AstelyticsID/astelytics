export function AstelyticsIdMockup() {
  return (
    <div
      className="relative mx-auto aspect-[9/16] w-full max-w-[220px]"
      role="img"
      aria-label="Astelytics ID app preview"
    >
      <div className="absolute inset-0 rounded-[30px] border border-primary/40 bg-linear-to-b from-secondary/70 to-background p-2 shadow-glow">
        <div className="relative flex h-full flex-col items-center overflow-hidden rounded-[24px] border border-border bg-background px-3 py-3.5">
          {/* Speaker / dynamic island */}
          <div className="h-1.5 w-12 rounded-full bg-secondary" />
          <p className="mt-3 text-center font-mono text-[9px] font-medium tracking-[0.2em] text-primary">
            ASTELYTICS ID
          </p>

          {/* Clean biometric Face ID scanner frame */}
          <div className="relative my-auto flex w-full items-center justify-center">
            <svg
              viewBox="0 0 120 120"
              className="mx-auto w-[86%] text-primary"
              fill="none"
            >
              {/* Soft radial background glow */}
              <circle cx="60" cy="60" r="40" fill="currentColor" opacity="0.06" />

              {/* Viewfinder corner brackets */}
              <path
                d="M22 40 V28 A6 6 0 0 1 28 22 H40
                   M80 22 H92 A6 6 0 0 1 98 28 V40
                   M98 80 V92 A6 6 0 0 1 92 98 H80
                   M40 98 H28 A6 6 0 0 1 22 92 V80"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                className="drop-shadow-[0_0_6px_var(--primary)]"
              />

              {/* Subtle inner dashed ring */}
              <circle
                cx="60"
                cy="60"
                r="34"
                stroke="currentColor"
                strokeWidth="1"
                strokeDasharray="3 5"
                opacity="0.28"
              />

              {/* Minimal, friendly Face ID icon */}
              {/* Left & right eyes */}
              <circle cx="47" cy="52" r="2.8" fill="currentColor" />
              <circle cx="73" cy="52" r="2.8" fill="currentColor" />
              {/* Nose */}
              <path
                d="M60 48 V64 A3 3 0 0 1 57 67 H55"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Smile */}
              <path
                d="M47 76 Q60 86 73 76"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
              />

              {/* Laser scan line */}
              <rect
                x="18"
                y="24"
                width="84"
                height="2"
                rx="1"
                className="fill-verification drop-shadow-[0_0_8px_var(--verification)] animate-[sdk-scan_2.4s_ease-in-out_infinite]"
              />
            </svg>
          </div>

          {/* Larger, readable status badges */}
          <div className="flex w-full flex-col items-center gap-2 pb-3">
            <div className="flex w-full items-center justify-center gap-1.5">
              <span className="whitespace-nowrap rounded-full border border-verification/60 bg-verification/10 px-2 py-1 font-mono text-[8px] font-medium text-verification">
                LIVENESS: 99.8%
              </span>
              <span className="whitespace-nowrap rounded-full border border-primary/60 bg-primary/10 px-2 py-1 font-mono text-[8px] font-medium text-primary">
                1:1 MATCH
              </span>
            </div>

            <span className="rounded-full border border-primary/40 bg-secondary/40 px-3 py-1 font-mono text-[8.5px] tracking-wider text-primary">
              LOCAL SDK · APK
            </span>
          </div>

          {/* Progress bar */}
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
            <div className="h-full w-4/5 rounded-full bg-linear-to-r from-primary to-verification" />
          </div>
        </div>
      </div>
    </div>
  );
}