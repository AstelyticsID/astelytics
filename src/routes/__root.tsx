import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, MessageSquare, Send, ShieldCheck, Sparkles, X } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { SiteHeader, SiteFooter } from "@/components/site-chrome";
import { Toaster } from "@/components/ui/sonner";
import { LanguageProvider } from "@/lib/i18n";
import { ThemeProvider } from "@/components/theme-provider";
import { sendChatMessage } from "@/lib/demo.functions";

const FAVICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="110 90 292 315" width="512" height="512"><defs><linearGradient id="neonCyan" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#38BDF8"/><stop offset="50%" stop-color="#00E5FF"/><stop offset="100%" stop-color="#2DD4BF"/></linearGradient><radialGradient id="lensGlass" cx="38%" cy="35%" r="65%"><stop offset="0%" stop-color="#7DD3FC" stop-opacity="0.9"/><stop offset="28%" stop-color="#0284C7"/><stop offset="68%" stop-color="#0B1324"/><stop offset="100%" stop-color="#04070D"/></radialGradient><filter id="glow" x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur stdDeviation="5" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><g filter="url(#glow)" stroke="url(#neonCyan)" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"><polygon points="236,112 276,112 360,378 314,378 295,318 217,318 198,378 152,378"/><polyline points="236,112 140,214 152,378"/><polyline points="276,112 372,214 360,378"/><line x1="140" y1="214" x2="210" y2="208"/><line x1="372" y1="214" x2="302" y2="208"/><line x1="140" y1="214" x2="198" y2="378"/><line x1="372" y1="214" x2="314" y2="378"/><line x1="236" y1="112" x2="276" y2="184"/><line x1="276" y1="112" x2="236" y2="184"/><line x1="217" y1="318" x2="295" y2="318"/><line x1="152" y1="378" x2="256" y2="308"/><line x1="360" y1="378" x2="256" y2="308"/></g><g filter="url(#glow)" fill="#38BDF8"><circle cx="236" cy="112" r="7.5"/><circle cx="276" cy="112" r="7.5"/><circle cx="140" cy="214" r="7"/><circle cx="372" cy="214" r="7"/><circle cx="152" cy="378" r="7.5"/><circle cx="198" cy="378" r="7"/><circle cx="314" cy="378" r="7"/><circle cx="360" cy="378" r="7.5"/><circle cx="217" cy="318" r="6.5"/><circle cx="295" cy="318" r="6.5"/></g><g transform="translate(256, 246)"><circle r="50" fill="#060A12" stroke="#38BDF8" stroke-width="4" filter="url(#glow)"/><circle r="41" fill="#0F172A" stroke="#7DD3FC" stroke-width="1.5"/><circle r="33" fill="url(#lensGlass)" stroke="#00E5FF" stroke-width="2"/><circle r="16" fill="#04070D" stroke="#38BDF8" stroke-width="1.2"/><circle cx="-11" cy="-11" r="6" fill="#E0F2FE" opacity="0.85"/><circle cx="10" cy="12" r="3" fill="#38BDF8" opacity="0.7"/></g></svg>`;
const FAVICON_DATA_URL = `data:image/svg+xml;utf8,${encodeURIComponent(FAVICON_SVG)}`;

const STARTER_QUESTIONS = [
  "What AI & VMS solutions do you offer?",
  "Do you support on-premise deployment?",
  "How can I request a demo or PoC?",
];

const TURNSTILE_SITE_KEY = import.meta.env["VITE_TURNSTILE_SITE_KEY"] as string | undefined;

function ChatWidget() {
  const askAI = useServerFn(sendChatMessage);
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [verifiedSession, setVerifiedSession] = useState(false);
  const [messages, setMessages] = useState<Array<{ role: "user" | "model"; text: string }>>([
    {
      role: "model",
      text: "Hello! I'm the Astelytics AI Assistant. Ask me about our VMS, AI video analytics, facial biometrics, or deployment options.",
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);
  const turnstileRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);

  const awaitingCheck = Boolean(TURNSTILE_SITE_KEY) && !verifiedSession && !turnstileToken;

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, open, loading]);

  useEffect(() => {
    if (!open || !TURNSTILE_SITE_KEY || verifiedSession) return;
    let cancelled = false;

    const renderWidget = () => {
      const ts = (window as unknown as { turnstile?: { render: Function; remove: Function; reset: Function } })
        .turnstile;
      if (cancelled || !ts || !turnstileRef.current || widgetIdRef.current) return;
      widgetIdRef.current = ts.render(turnstileRef.current, {
        sitekey: TURNSTILE_SITE_KEY,
        action: "chat_message",
        appearance: "interaction-only",
        theme: "dark",
        callback: (token: string) => setTurnstileToken(token),
        "expired-callback": () => {
          setTurnstileToken("");
          setVerifiedSession(false);
        },
        "error-callback": () => setTurnstileToken(""),
      });
    };

    if ((window as unknown as { turnstile?: unknown }).turnstile) {
      renderWidget();
    } else {
      let script = document.querySelector<HTMLScriptElement>('script[src*="challenges.cloudflare.com/turnstile"]');
      if (!script) {
        script = document.createElement("script");
        script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
        script.async = true;
        script.defer = true;
        document.head.appendChild(script);
      }
      script.addEventListener("load", renderWidget);
      return () => {
        cancelled = true;
        script?.removeEventListener("load", renderWidget);
      };
    }

    return () => {
      cancelled = true;
      const ts = (window as unknown as { turnstile?: { remove: Function } }).turnstile;
      if (ts && widgetIdRef.current) {
        ts.remove(widgetIdRef.current);
        widgetIdRef.current = null;
      }
      if (!verifiedSession) setTurnstileToken("");
    };
  }, [open, verifiedSession]);

  async function handleSend(textToSend?: string) {
    const trimmed = (textToSend ?? input).trim();
    if (!trimmed || loading || awaitingCheck) return;
    const nextMessages = [...messages, { role: "user" as const, text: trimmed }];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);
    try {
      const result = await askAI({ data: { messages: nextMessages, turnstileToken } });
      setMessages((prev) => [...prev, { role: "model", text: result.reply }]);
      if (turnstileToken) {
        setVerifiedSession(true);
      }
    } catch (err) {
      const msg =
        err instanceof Error && err.message ? err.message : "Connection error. Please email info@astelytics.com.";
      if (msg.includes("Anti-spam") || msg.includes("Security check")) {
        setTurnstileToken("");
        setVerifiedSession(false);
        const ts = (window as unknown as { turnstile?: { reset: Function } }).turnstile;
        if (ts && widgetIdRef.current) ts.reset(widgetIdRef.current);
      } else if (turnstileToken) {
        setVerifiedSession(true);
      }
      setMessages((prev) => [...prev, { role: "model", text: msg }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
      {open && (
        <div className="mb-3 flex h-[480px] w-[350px] max-w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-xl border border-border bg-background/95 shadow-2xl backdrop-blur-md">
          <div className="flex items-center justify-between border-b border-border bg-card/80 px-4 py-3">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold leading-none text-foreground">Astelytics AI</p>
                <p className="mt-1 text-xs text-muted-foreground">Technical & Product Assistant</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="rounded-md p-1 text-muted-foreground transition hover:bg-accent hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[85%] whitespace-pre-wrap rounded-xl px-3.5 py-2.5 leading-relaxed ${m.role === "user" ? "bg-primary text-primary-foreground" : "border border-border bg-card text-foreground"}`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            {messages.length === 1 && !loading && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {STARTER_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    disabled={awaitingCheck}
                    onClick={() => void handleSend(q)}
                    className="rounded-full border border-border bg-card/60 px-3 py-1.5 text-left text-xs text-muted-foreground transition hover:border-primary hover:text-foreground disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}
            {loading && (
              <div className="flex justify-start">
                <div className="flex items-center gap-2 rounded-xl border border-border bg-card px-3.5 py-2.5 text-xs text-muted-foreground">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                  Thinking...
                </div>
              </div>
            )}
          </div>
          <div className={awaitingCheck ? "border-t border-border/60 bg-card/40 px-3 py-2" : "hidden"}>
            <p className="mb-1.5 flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <ShieldCheck className="h-3.5 w-3.5 text-primary" />
              Complete quick security check to chat:
            </p>
            <div ref={turnstileRef} />
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSend();
            }}
            className="flex items-center gap-2 border-t border-border bg-card/60 p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={awaitingCheck ? "Complete security check above..." : "Ask about VMS, biometrics, SDK..."}
              maxLength={500}
              disabled={loading || awaitingCheck}
              className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground outline-none transition focus:border-primary disabled:cursor-not-allowed disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={loading || awaitingCheck || !input.trim()}
              aria-label="Send message"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground transition hover:bg-primary/90 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Open Astelytics AI Assistant"
        className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition hover:scale-105 hover:bg-primary/90"
      >
        {open ? <X className="h-5 w-5" /> : <MessageSquare className="h-5 w-5" />}
      </button>
    </div>
  );
}

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">This page didn't load</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Astelytics" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Montserrat:wght@500;600;700;800&family=JetBrains+Mono:wght@400;500&family=Noto+Sans+Khmer:wght@400;500;600;700&display=swap",
      },
      {
        rel: "icon",
        type: "image/svg+xml",
        href: "https://lovable.dev/projects/95117637-19f1-4a18-97a3-8949160c30b4?view=files&file=favicon.svg",
      },
      {
        rel: "shortcut icon",
        href: "https://lovable.dev/projects/95117637-19f1-4a18-97a3-8949160c30b4?view=files&file=favicon.svg",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" dir="ltr" className="dark">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <LanguageProvider>
          {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
          <SiteHeader />
          <Outlet />
          <SiteFooter />
          <Toaster />
          <ChatWidget />
        </LanguageProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
