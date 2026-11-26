import { useEffect, useRef, useState } from "react";
import { DEMO_PREFILL_EVENT } from "@/lib/industries";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, CheckCircle2, Mail, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ContactTurnstile } from "@/components/contact-turnstile";
import { submitDemoRequest } from "@/lib/demo.functions";
import { demoSchema } from "@/lib/demo-schema";
import { CONTACT_EMAIL, GLOBAL_REGIONS } from "@/lib/contact";
import { demoReference, forwardDemoWebhook } from "@/lib/demo-reference";
import { useI18n } from "@/lib/i18n";
import type { MessageKey } from "@/lib/i18n/locales/en";

const fields = [
  {
    name: "full_name",
    label: "form.fullName",
    type: "text",
    placeholder: "form.fullNamePlaceholder",
    max: 100,
    autoComplete: "name",
  },
  { name: "email", label: "form.email", type: "email", placeholder: null, max: 255, autoComplete: "email" },
  {
    name: "company",
    label: "form.company",
    type: "text",
    placeholder: "form.companyPlaceholder",
    max: 150,
    autoComplete: "organization",
  },
] as const;

export function DemoForm() {
  const submit = useServerFn(submitDemoRequest);
  const { t } = useI18n();
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [failed, setFailed] = useState(false);
  const [reference, setReference] = useState("");
  const [consent, setConsent] = useState(false);
  const [startedAt, setStartedAt] = useState(0);
  const [token, setToken] = useState("");
  const [resetKey, setResetKey] = useState(0);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const onPrefill = (e: Event) => {
      const message = (e as CustomEvent<{ message?: string }>).detail?.message;
      if (messageRef.current && message) messageRef.current.value = message;
    };
    window.addEventListener(DEMO_PREFILL_EVENT, onPrefill);
    return () => window.removeEventListener(DEMO_PREFILL_EVENT, onPrefill);
  }, []);
  useEffect(() => setStartedAt(Date.now()), []);
  const siteKey = import.meta.env["VITE_TURNSTILE_SITE_KEY"];

  function reset() {
    setState("idle");
    setErrors({});
    setFailed(false);
    setConsent(false);
    setStartedAt(Date.now());
    setToken("");
    setResetKey((value) => value + 1);
  }
  function validationMessage(field: string, message: string) {
    if (message === "Required") return t("form.required");
    if (message === "Invalid email") return t("form.invalidEmail");
    if (field === "consent") return t("form.consentRequired");
    return message;
  }
  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === "sending") return;
    const parsed = demoSchema.safeParse({
      ...Object.fromEntries(new FormData(event.currentTarget)),
      consent,
      started_at: startedAt,
      turnstile_token: token,
    });
    if (!parsed.success) {
      setErrors(
        Object.fromEntries(
          parsed.error.issues.map((issue) => {
            const field = String(issue.path[0]);
            return [field, validationMessage(field, issue.message)];
          }),
        ),
      );
      return;
    }
    if (siteKey && !token) {
      setErrors({ turnstile_token: t("form.turnstileRequired") });
      return;
    }
    setErrors({});
    setFailed(false);
    setState("sending");
    try {
      await submit({ data: parsed.data });
      const ref = demoReference();
      const {
        turnstile_token: _token,
        website_url: _hp,
        started_at: _started,
        ...fieldsOnly
      } = parsed.data as Record<string, unknown>;
      void forwardDemoWebhook(import.meta.env["VITE_DEMO_WEBHOOK_URL"], {
        reference: ref,
        submitted_at: new Date().toISOString(),
        ...fieldsOnly,
      });

      try {
        await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            access_key: "41a254a7-7a53-4f50-b249-09b2ac72726e",
            subject: `New Demo Request (${ref}) — Astelytics`,
            from_name: "Astelytics Website",
            reference: ref,
            ...fieldsOnly,
          }),
        });
      } catch {
        // Заявка уже сохранена в Supabase
      }

      setReference(ref);
      setState("done");
      toast.success(t("form.toastTitle"), { description: t("form.toastBody") });
    } catch {
      setFailed(true);
      setState("idle");
      setToken("");
      setResetKey((value) => value + 1);
    }
  }

  if (state === "done")
    return (
      <div role="status" className="mx-auto h-full max-w-2xl rounded-lg glass p-6 text-center shadow-glow sm:p-12">
        <CheckCircle2 className="mx-auto h-12 w-12 text-primary" />
        <h3 className="mt-5 text-2xl font-bold">{t("form.receivedTitle")}</h3>
        <p className="mt-3 font-mono text-sm text-primary" dir="ltr">
          {t("form.referenceId")}: {reference}
        </p>
        <p className="mt-3 text-muted-foreground">{t("form.receivedBody")}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button asChild variant="outline" className="h-auto max-w-full whitespace-normal py-3">
            <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Demo request ${reference}`)}`}>
              <Mail className="shrink-0" />
              {t("form.urgent")} {CONTACT_EMAIL}
            </a>
          </Button>
          <Button variant="ghost" className="h-auto whitespace-normal py-3" onClick={reset}>
            <RotateCcw />
            {t("form.another")}
          </Button>
        </div>
      </div>
    );

  const input =
    "mt-2 w-full rounded-md border border-input bg-background/60 px-4 py-3 text-sm outline-none transition focus:border-primary focus:ring-1 focus:ring-ring";
  const busy = state === "sending";
  return (
    <form
      onSubmit={onSubmit}
      noValidate
      aria-label={t("form.aria")}
      className="grid h-full gap-5 rounded-lg glass p-5 sm:p-8 md:grid-cols-2"
    >
      <div className="sr-only" aria-hidden="true">
        <label>
          Website URL
          <input name="website_url" tabIndex={-1} autoComplete="off" maxLength={500} />
        </label>
      </div>
      <input type="hidden" name="started_at" value={startedAt} />
      {fields.map((field) => {
        const label = t(field.label);
        return (
          <label key={field.name} className="text-sm font-medium">
            {label} *
            <input
              name={field.name}
              type={field.type}
              required
              aria-label={`${label} *`}
              autoComplete={field.autoComplete}
              placeholder={field.placeholder ? t(field.placeholder as MessageKey) : "name@company.com"}
              maxLength={field.max}
              disabled={busy}
              aria-invalid={Boolean(errors[field.name])}
              aria-describedby={errors[field.name] ? `${field.name}-error` : undefined}
              className={input}
            />
            {errors[field.name] && (
              <span id={`${field.name}-error`} role="alert" className="mt-1 block text-xs text-destructive">
                {errors[field.name]}
              </span>
            )}
          </label>
        );
      })}
      <label className="text-sm font-medium">
        {t("form.region")} *
        <input
          name="region"
          required
          aria-label={`${t("form.region")} *`}
          list="global-regions"
          placeholder={t("form.regionPlaceholder")}
          maxLength={100}
          disabled={busy}
          aria-invalid={Boolean(errors["region"])}
          aria-describedby={errors["region"] ? "region-error" : undefined}
          className={input}
        />
        <datalist id="global-regions">
          {GLOBAL_REGIONS.map((region) => (
            <option key={region} value={region} />
          ))}
        </datalist>
        {errors["region"] && (
          <span id="region-error" role="alert" className="mt-1 block text-xs text-destructive">
            {errors["region"]}
          </span>
        )}
      </label>
      <label className="text-sm font-medium md:col-span-2">
        {t("form.message")}
        <textarea
          name="message"
          ref={messageRef}
          rows={4}
          maxLength={2000}
          disabled={busy}
          placeholder={t("form.messagePlaceholder")}
          className={input}
        />
      </label>
      <div className="md:col-span-2">
        <div className="flex items-start gap-3">
          <Checkbox
            id="inquiry-consent"
            checked={consent}
            required
            disabled={busy}
            onCheckedChange={(value) => setConsent(value === true)}
            aria-invalid={Boolean(errors["consent"])}
            aria-describedby={errors["consent"] ? "consent-error" : undefined}
            className="mt-0.5"
          />
          <label htmlFor="inquiry-consent" className="text-xs leading-relaxed text-muted-foreground">
            {t("form.consentBefore")}{" "}
            <Link to="/privacy" className="text-primary underline underline-offset-4">
              {t("form.consentLink")}
            </Link>{" "}
            {t("form.consentAfter")}
          </label>
        </div>
        {errors["consent"] && (
          <p id="consent-error" role="alert" className="mt-2 text-xs text-destructive">
            {errors["consent"]}
          </p>
        )}
      </div>
      <ContactTurnstile onToken={setToken} resetKey={resetKey} />
      {errors["turnstile_token"] && (
        <p role="alert" className="text-xs text-destructive md:col-span-2">
          {errors["turnstile_token"]}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-4 md:col-span-2">
        <Button type="submit" disabled={busy || !startedAt} className="h-auto px-6 py-3 font-semibold shadow-glow">
          {busy ? t("form.sending") : t("form.send")}
          <ArrowRight className="h-4 w-4" />
        </Button>
        {failed && (
          <span role="alert" className="text-sm text-destructive">
            {t("form.failure")} {CONTACT_EMAIL}.
          </span>
        )}
      </div>
    </form>
  );
}
