# Branding update

- [x] Generate Propaxar favicon, Apple touch and app icons from the supplied logo.
- [x] Replace default social imagery and update sitewide metadata.
- [x] Verify icon sizes, served metadata and removal of template assets.

# Property link previews

- [x] Set the homepage Open Graph description to the requested text.
- [x] Add property-specific titles, descriptions and cover images; verify pa193 and an incomplete fixture in the browser.
- [ ] Verify published crawler-visible HTML after publication (blocked until the user requests publishing; verified-crawler output cannot be reproduced by spoofing WhatsApp's user agent).
# Property video section

- [x] Render `videos` under the gallery: full-width player with cover poster and large play button, inline playback, fullscreen, thumbnail picker for several videos, hidden when there is no video.
- [ ] The `web-propiedad` function must return the `videos` column: it is not in the response for any ref (pa193-pa227) and the `propiedades` table is not readable with the site's key (RLS shows 0 rows).
