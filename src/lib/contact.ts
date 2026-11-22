export const CONTACT_EMAIL = "info@astelytics.com";
export const SUPPORT_EMAIL = "support@astelytics.com";
export const CONTACT_PHONE = "+995 599 01 60 45";
export const CONTACT_PHONE_HREF = "tel:+995599016045";
export const OFFICE_ADDRESS = "Nino and Ilia Nakashidze Street No. 1, Krtsanisi District, Tbilisi, Georgia";
export const GLOBAL_REGIONS = ["North America", "South America", "Europe", "MENA", "Asia", "Africa"] as const;

export function demoEmailHref(data: { full_name: string; email: string; company: string; region: string; message?: string }) {
  const subject = `Enterprise demo request — ${data.company}`;
  const body = `Name: ${data.full_name}\nEmail: ${data.email}\nCompany: ${data.company}\nRegion / Country: ${data.region}\n\n${data.message ?? ""}`;
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}