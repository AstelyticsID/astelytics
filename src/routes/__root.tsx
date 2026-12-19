import { CONTACT_EMAIL, CONTACT_PHONE } from "@/lib/contact";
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

const ORGANIZATION_LD = JSON.stringify({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://astelytics.com/#organization",
      name: "Astelytics",
      legalName: "Astelytics LLC",
      url: "https://astelytics.com/",
      logo: "https://astelytics.com/astelytics_logo_256x256.png",
      image: "https://astelytics.com/og-image.jpg",
      email: CONTACT_EMAIL,
      telephone: CONTACT_PHONE,
      address: { "@type": "PostalAddress", streetAddress: "Nino and Ilia Nakashidze Street No. 1", addressLocality: "Tbilisi", addressCountry: "GE" },
      sameAs: ["https://t.me/Astelytics_ID_bot"],
    },
    {
      "@type": "WebSite",
      "@id": "https://astelytics.com/#website",
      name: "Astelytics",
      url: "https://astelytics.com/",
      publisher: { "@id": "https://astelytics.com/#organization" },
    },
    {
      "@type": "SoftwareApplication",
      name: "Astelytics Unified Visual Intelligence Platform",
      applicationCategory: "SecurityApplication",
      operatingSystem: "Web, Android, On-premise, Cloud",
      url: "https://astelytics.com/",
      description: "Real-time video analytics, top NIST-ranked facial recognition, liveness detection, e-KYC, Visual LLM, VMS, PSIM, and Digital Twin.",
      publisher: { "@id": "https://astelytics.com/#organization" },
    },
  ],
});

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Astelytics" },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "Astelytics" },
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
        type: "image/png",
        sizes: "256x256",
        href: "/astelytics_logo_256x256.png",
      },
      {
        rel: "shortcut icon",
        href: "/favicon.ico",
      },
      {
        rel: "icon",
        type: "image/svg+xml",
        href: "/favicon.svg",
      },
      {
        rel: "apple-touch-icon",
        sizes: "256x256",
        href: "/astelytics_logo_256x256.png",
      },
    ],
    scripts: [{ type: "application/ld+json", children: ORGANIZATION_LD }],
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