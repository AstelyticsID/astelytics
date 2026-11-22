import { Globe, LifeBuoy, Mail, MapPin, Phone } from "lucide-react";
import { CONTACT_EMAIL, SUPPORT_EMAIL, CONTACT_PHONE, CONTACT_PHONE_HREF, OFFICE_ADDRESS } from "@/lib/contact";
import { useI18n } from "@/lib/i18n";

export function CorporateContact() {
  const { t } = useI18n();
  const details = [
    { icon: MapPin, label: t("contact.headquarters"), content: <><p className="font-semibold text-foreground">Astelytics LLC</p><p className="mt-1" dir="ltr">{OFFICE_ADDRESS}</p></> },
    { icon: Mail, label: t("contact.sales"), content: <a href={`mailto:${CONTACT_EMAIL}`} dir="ltr" className="inline-block max-w-full break-words text-foreground transition hover:text-primary focus-visible:outline-ring">{CONTACT_EMAIL}</a> },
    { icon: LifeBuoy, label: t("contact.support"), content: <a href={`mailto:${SUPPORT_EMAIL}`} dir="ltr" className="inline-block max-w-full break-words text-foreground transition hover:text-primary focus-visible:outline-ring">{SUPPORT_EMAIL}</a> },
    { icon: Phone, label: t("contact.phone"), content: <a href={CONTACT_PHONE_HREF} dir="ltr" className="inline-block text-foreground transition hover:text-primary focus-visible:outline-ring">{CONTACT_PHONE}</a> },
    { icon: Globe, label: t("contact.coverage"), content: <><p>{t("contact.regions")}</p><p className="mt-2 text-xs">{t("contact.response")}</p></> },
  ];
  return <aside className="flex h-full flex-col gap-6 rounded-xl glass p-8" aria-label={t("section.contact.kicker")}>
    {details.map(({ icon: Icon, label, content }) => <div key={label} className={`flex items-start gap-4 ${Icon === Globe ? "mt-auto border-t border-border/60 pt-6" : ""}`}>
      <Icon aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
      <div className="min-w-0 flex-1"><h3 className="text-sm font-semibold text-foreground">{label}</h3><div className="mt-2 text-sm leading-relaxed text-muted-foreground">{content}</div></div>
    </div>)}
  </aside>;
}