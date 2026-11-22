import { z } from "zod";

export const demoSchema = z.object({
  full_name: z.string().trim().min(1, "Required").max(100),
  email: z.string().trim().email("Invalid email").max(255),
  company: z.string().trim().min(1, "Required").max(150),
  region: z.string().trim().min(1, "Required").max(100),
  message: z.string().trim().max(2000).optional().default(""),
  consent: z.literal(true, { errorMap: () => ({ message: "Please agree to the Privacy Policy & GDPR Notice." }) }),
  website_url: z.string().max(500).optional().default(""),
  started_at: z.number().int().positive(),
  turnstile_token: z.string().max(2048).optional().default(""),
});

export function ignoreDemoSubmission(data: { website_url: string; started_at: number }, now: number) {
  return data.website_url.trim().length > 0 || now - data.started_at < 2500;
}

export function demoRecord(data: z.infer<typeof demoSchema>, now: number) {
  return {
    full_name: data.full_name, email: data.email, company: data.company, region: data.region,
    message: `${data.message}\n\nPrivacy consent: accepted ${new Date(now).toISOString()} (Privacy Policy & GDPR Notice, 2026-11-21).`,
  };
}