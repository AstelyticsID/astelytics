import { describe, expect, it } from "vitest";
import { CONTACT_EMAIL, SUPPORT_EMAIL, CONTACT_PHONE, CONTACT_PHONE_HREF, OFFICE_ADDRESS, demoEmailHref } from "@/lib/contact";

describe("Corporate contact routing", () => {
  it("routes general and demo inquiries to info@astelytics.com", () => {
    expect(CONTACT_EMAIL).toBe("info@astelytics.com");
    expect(demoEmailHref({ full_name: "Example", email: "buyer@example.com", company: "Example Co", region: "Europe" })).toMatch(/^mailto:info@astelytics\.com\?/);
  });
  it("keeps technical support separate from sales inquiries", () => {
    expect(SUPPORT_EMAIL).toBe("support@astelytics.com");
    expect(SUPPORT_EMAIL).not.toBe(CONTACT_EMAIL);
  });
  it("dials the supplied Georgia phone number", () => {
    expect(CONTACT_PHONE).toBe("+995 599 01 60 45");
    expect(CONTACT_PHONE_HREF).toBe("tel:+995599016045");
    expect(CONTACT_PHONE_HREF).toBe(`tel:${CONTACT_PHONE.replaceAll(" ", "")}`);
  });
  it("retains the legal headquarters address unchanged", () => {
    expect(OFFICE_ADDRESS).toBe("Nino and Ilia Nakashidze Street No. 1, Krtsanisi District, Tbilisi, Georgia");
  });
});