import { createFileRoute } from "@tanstack/react-router";
import { recognitionSessionSchema } from "@/lib/face-recognition-session";
import { readLimitedResponse } from "@/lib/request-security";

export const Route = createFileRoute("/api/public/face-session/end")({
  staticData: { sitemap: false },
  server: { handlers: { POST: async ({ request }) => {
    if (request.headers.get("origin") !== new URL(request.url).origin) return new Response(null, { status: 403 });
    try {
      // Bound the beacon body and validate proof before any provider mutation.
      const text = await readLimitedResponse(new Response(request.body), 8192);
      const payload = text ? JSON.parse(text) : {};
      const proof = recognitionSessionSchema.safeParse(payload);
      if (!proof.success && Object.keys(payload).length) return new Response(null, { status: 400 });
      const { endVianteSession } = await import("@/lib/viante.server");
      await endVianteSession({ recognitionUrl: process.env["VIANTE_API_URL"], recognitionUsername: process.env["VIANTE_API_USERNAME"], recognitionPassword: process.env["VIANTE_API_PASSWORD"], sessionSecret: process.env["VIANTE_SESSION_SECRET"] }, proof.success ? proof.data.sessionId : undefined, proof.success ? proof.data.sessionToken : undefined, proof.success ? proof.data.referenceId : undefined);
      return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
    } catch { return new Response(null, { status: 503, headers: { "Cache-Control": "no-store" } }); }
  } } },
});
