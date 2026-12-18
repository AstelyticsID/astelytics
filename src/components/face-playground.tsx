) : tab === "MOBILE DEMO" ? (
          <div className="mx-auto grid max-w-5xl gap-8 p-6 sm:p-10 lg:grid-cols-[200px_minmax(0,1fr)_auto] lg:items-center lg:gap-10">
            <AstelyticsIdMockup />

            <div className="min-w-0">
              <p className="font-mono text-[10px] tracking-wider text-primary">
                NATIVE ANDROID · ON-DEVICE BIOMETRICS
              </p>
              <h2 className="mt-2.5 text-2xl font-bold">Astelytics ID</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Explore face detection, 1:1 verification, 1:N recognition, passive &amp; active liveness, and facial
                attributes directly in the native Android app.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <Button asChild className="h-auto max-w-full whitespace-normal py-3 text-xs font-semibold shadow-glow">
                  <a href={MOBILE_APK_PATH} download="Astelytics-ID.apk" target="_blank" rel="noopener noreferrer">
                    <Download className="h-4 w-4" />
                    Download APK for Android
                  </a>
                </Button>
                <Button asChild variant="outline" className="h-auto whitespace-normal py-3 text-xs">
                  <Link to="/mobile-sdk-demo">
                    View full scenarios
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>

              <div className="mt-5">
                <a
                  href={TELEGRAM_BOT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-500/10 px-3.5 py-1.5 text-xs font-medium text-sky-400 transition-colors hover:bg-sky-500/20"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>No Android? Try {TELEGRAM_BOT_HANDLE} on iOS / PC</span>
                </a>
              </div>
            </div>

            {/* Larger QR code card with animated scan line */}
            <div className="flex flex-col items-center justify-center rounded-2xl border border-primary/30 bg-secondary/10 p-5 shadow-[0_0_40px_-20px_var(--primary)]">
              <div className="relative overflow-hidden rounded-xl bg-white p-3.5">
                <QRCodeSVG
                  value={MOBILE_APK_URL}
                  size={176}
                  level="M"
                  bgColor="#ffffff"
                  fgColor="#000000"
                  marginSize={1}
                  title="Astelytics ID APK QR Code"
                />
                <span
                  className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-primary shadow-[0_0_12px_var(--primary)] animate-[sdk-qr_2.4s_ease-in-out_infinite]"
                  aria-hidden="true"
                />
              </div>
              <p className="mt-3 text-center font-mono text-[10px] tracking-wider text-primary">
                SCAN · ANDROID APK
              </p>
            </div>
          </div>