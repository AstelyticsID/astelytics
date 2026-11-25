import { createFileRoute } from "@tanstack/react-router";
import { endGallerySchema } from "@/lib/face-gallery";

export const Route = createFileRoute("/api/public/face-gallery/end")({
  staticData: { sitemap: false },
  server: { handlers: { POST: async ({ request }) => {
    if (request.headers.get("origin") !== new URL(request.url).origin) return new Response(null, { status: 403 });
    if (Number(request.headers.get("content-length")) > 40000) return new Response(null, { status: 413 });
    try {
      const { readLimitedResponse } = await import("@/lib/request-security");
      const body = await readLimitedResponse(new Response(request.body), 40000);
      const { tokens } = endGallerySchema.parse(JSON.parse(body));
      const { endVianteGallerySession } = await import("@/lib/viante.server");
      await endVianteGallerySession({ recognitionUrl: process.env["VIANTE_API_URL"], recognitionUsername: process.env["VIANTE_API_USERNAME"], recognitionPassword: process.env["VIANTE_API_PASSWORD"], sessionSecret: process.env["VIANTE_SESSION_SECRET"] }, tokens);
      return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
    } catch { return new Response(null, { status: 503, headers: { "Cache-Control": "no-store" } }); }
  } } },
});