<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- Keep the portrait-based eKYC showcase isolated from footage tracking; it is a client-side demonstration, not a real verification service.
- Drive eKYC pose frames, mesh motion and completion gates from one shared elapsed-time state to keep liveness actions synchronized and testable.
- Footage overlays use annotated time-keyframes with interpolation and disappear outside reviewed spans; never imply these demonstration overlays are live model detections.
- Render selected city HUD badges in footage coordinates directly above boxes and loop only the reviewed shared visible span; this avoids detached labels and invented offscreen tracks.
- Retail overlay text uses fixed 10–11px HUD type and container queries to drop secondary lines and move the audience panel below the footage in narrow frames; this keeps labels legible without overlaps at every size.
- Keep each demonstration scene's annotated boxes, timing gates and dashboard figures in its own `src/lib` module driven by one elapsed-time clock, with the component only rendering them; this keeps overlays synchronized and testable without a browser.
- Render the shared site header and footer around the root Outlet; this keeps desktop and mobile navigation consistent across content pages.
- Keep native SSR-safe locale catalogs under `src/lib/i18n` with English fallback and fixed homepage anchor IDs; persist only the language preference, apply Arabic RTL at the root, and keep footage HUDs LTR.
- Keep the mobile SDK page informational, with reusable SVG scenario headers and a direct release download; biometric demonstration workflows run in the native app rather than a browser simulation.
- Use one shared 16:9 media wrapper and compact showcase variants in the hero and solution tabs; keep full dashboards outside that frame so media dimensions never vary between pillars.
- Define hero scene order and dwell times in a pure module, and allow banking to finish its verification clock before rotation.
- Save demo requests through the existing action and offer a populated mailto afterward until managed email sending is configured; never imply a saved request has been emailed.
- Keep retail canvas trajectories, telemetry, dashboard periods, and SOC event schedules in pure demonstration modules; use requestAnimationFrame for canvas rendering and one shared clock for wall playback.
- Label reused wall footage, generated retail scenes, events and stream telemetry as demonstrations; native camera names do not establish actual connected feeds.
- Keep uploaded mall and incident annotations in the pure VMS demo module and derive their overlays from video playback time; the fixed four-source wall uses a shared epoch to prevent alert drift.
- Share the retail camera catalog and rotation policy between the retail tab and capture gallery; keep the tab controls inside the fixed media frame so camera switching never shifts layout.
- Keep UVP search candidates, GIS nodes and automation gates in a pure demo module; reuse the footage epoch and label all search and subsystem outcomes as simulations to avoid implying live integrations.
- Keep the uploaded 3D twin video unobstructed except for edge HUD controls; share its camera-zone catalog with the matrix and drive industrial cards, operator logs and pipelines through one pure state transition module that never invokes physical systems.
- Keep face inference behind the dedicated service and validated server proxy; private API credentials use unprefixed server secrets and the unconnected fallback is explicitly illustrative, never actual biometric verification.
- Connect the six face workflows through Viante server actions only; real-mode failures never fall back to generated biometric results, and webcam ownership is retained in an encrypted HttpOnly session cookie for exact-ID cleanup without a new database.
- Reuse the existing shared face gallery; verification deletes only its generated bucket, search/webcam delete only server-owned enrollment IDs, and cleanup never scans or purges another site's temporary prefixes, to protect shared identities.
- Share Android release links through one module so web and mobile demonstration downloads stay consistent.
- Keep contact rendering in its own component and validation/consent rules in a shared pure schema; persist only inquiry fields with dated consent evidence, never anti-spam tokens.
- Keep corporate contact values in the shared contact module and labels in locale catalogs; render the details separately from the unchanged inquiry form so presentation updates cannot alter submission protections.
- Treat the contact IP limiter as an approved best-effort per-server defense, not a distributed quota; keep its window rules pure and tested.
- Use bounded streaming reads for face API responses and shared IP precedence; this prevents large payloads from exhausting memory and keeps network identity handling consistent.
- Privacy copy must distinguish local demonstration state, connected-provider processing and released native-app behavior; do not infer provider retention or certified compliance from web source.
- Share FRTE tables through one benchmark data module and panel/modal views; keep pending source attribution visible until a dated algorithm-specific report is supplied.
- Keep traffic scene gates, period metrics, evidence filters and CSV serialization in one pure demonstration module; footage crops and supplied vehicle records are illustrative, never measured violations or confirmed identities.
- Isolate the Safe City tab playlist from hero and wall playback; advance full clips on native ended events while hiding tracking outside reviewed annotations, so other feeds retain their existing clocks.
- Keep passive liveness in a dedicated inline camera panel with a cancellable five-frame sequence and readiness guards; API errors must preserve the preview and never generate fallback verdicts.
- Derive face analytics KPIs, charts and events from one pure simulated filter model, separate from real session checks, so camera and period views stay consistent.
- Follow src/hooks/AGENTS.md for face camera lifecycles.

- Follow src/lib/AGENTS.md for gallery search.
- Industry cards open one shared detail dialog; demo prefill uses a window event to keep the form decoupled.


- Canonical and og:url are absolute https://astelytics.com URLs on each leaf route; og:image uses public/og-image.jpg per route, and sitewide Organization/WebSite JSON-LD lives in __root.tsx, so previews and indexing never point at test domains.
