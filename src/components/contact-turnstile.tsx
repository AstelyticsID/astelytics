import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";

type TurnstileApi = {
  render: (element: HTMLElement, options: { sitekey: string; theme: "dark"; action: string; callback: (token: string) => void; "expired-callback": () => void; "error-callback": () => void }) => string;
  remove: (id: string) => void;
};

export function ContactTurnstile({ onToken, resetKey }: { onToken: (token: string) => void; resetKey: number }) {
  const container = useRef<HTMLDivElement>(null);
  const { t } = useI18n();
  const [failed, setFailed] = useState(false);
  const siteKey = import.meta.env["VITE_TURNSTILE_SITE_KEY"] as string | undefined;
  useEffect(() => {
    if (!siteKey) return;
    setFailed(false);
    onToken("");
    let active = true;
    let widget: string | undefined;
    const api = () => (window as Window & { turnstile?: TurnstileApi }).turnstile;
    const mount = () => {
      const service = api();
      if (!active || !service || !container.current || widget !== undefined) return;
      widget = service.render(container.current, { sitekey: siteKey, theme: "dark", action: "demo_request", callback: onToken, "expired-callback": () => onToken(""), "error-callback": () => { onToken(""); setFailed(true); } });
    };
    let script = document.querySelector<HTMLScriptElement>('script[data-contact-turnstile]');
    if (!script) {
      script = document.createElement("script");
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.dataset["contactTurnstile"] = "true";
      document.head.appendChild(script);
    }
    const fail = () => { if (active) setFailed(true); };
    script.addEventListener("load", mount);
    script.addEventListener("error", fail);
    mount();
    const timeout = window.setTimeout(() => { if (active && widget === undefined) setFailed(true); }, 15000);
    return () => { active = false; window.clearTimeout(timeout); script.removeEventListener("load", mount); script.removeEventListener("error", fail); if (widget !== undefined) api()?.remove(widget); };
  }, [siteKey, onToken, resetKey]);
  if (!siteKey) return null;
  return <div className="min-w-0 md:col-span-2"><div ref={container} className="overflow-x-auto" />{failed && <p role="alert" className="mt-2 text-xs text-destructive">{t("form.turnstileFailed")}</p>}</div>;
}