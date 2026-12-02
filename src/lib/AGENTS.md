# Face gallery

- Keep inline recognition enrollment-first with a 60-second sequential loop; validate and retain sessionId, referenceId and the purpose-bound AES-GCM sessionToken in memory, sending all three on frames and cleanup. Verify token-owned IDs server-side rather than depending on cookies or instance memory; settle pending enrollment and never clear a newer session cookie during old-session cleanup.

- Derive search query presets from the gallery scene catalog with off-screen canvas crops after mount, reusing the decoded source for enrollment; this keeps presets tied to real scene pixels without changing other tabs.

- Theme state belongs to the shared root provider, storage reads occur after hydration, and semantic CSS tokens style both modes; this avoids per-route theme drift and SSR mismatches.

- Keep default Face Search scenes in a dedicated persistent provider bucket with a bundled offline-generated ID/identity/box index; runtime reads only that allowlist and never enrolls or cleans static IDs. Custom additions alone use incremental session enrollment in the shared gallery, AES-GCM ownership manifests and an encrypted HttpOnly owner cookie; clean only those exact custom IDs on removal, withdrawal, expiry or close. This enables immediate default search without weakening shared-identity protection.

- Keep Technologies and industry banner presentation metadata as typed locale keys, resolved with the shared useI18n hook; this makes selector changes update every label without separate language state.
- Android demo label and eKYC badges live in src/lib/android-demo.ts and stay English in every locale; all links go to the /mobile-sdk-demo (Astelytics ID) page, whose embedded QR, copy and download target the site-hosted APK asset in mobile-release.ts, so downloads never depend on GitHub visibility.
- UVP Visual LLM presets and keyword search resolve only against UVP_INDEX in uvp-demo.ts, which mirrors reviewed feed annotations; matches highlight boxes and timeline markers without seeking the shared-epoch feeds.
