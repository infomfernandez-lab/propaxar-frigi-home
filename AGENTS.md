# Project rules

- Keep sitewide branding metadata in `index.html` and generated browser/install icons in `public/`; this lets crawlers and browsers resolve them without JavaScript.
- Derive favicon, touch and install icons from the same supplied brand asset and declare app icons in `public/site.webmanifest`; this keeps browser and installed-app identity consistent.
- Property routes own their Spanish Open Graph metadata and self-referencing canonical via Helmet; Classic hosting relies on verified-crawler prerendering, so validate the published crawler response rather than treating browser head tags as proof of WhatsApp delivery.
- Mark static social tags as Helmet-managed and mirror their fallbacks at the app root so route overrides replace rather than duplicate them and defaults return on navigation.