# garden

A small personal site, grown as a pixel-art garden. It follows the sky over Amsterdam: a day/night toggle turns the sun into a moon, the season follows the date, and seasonal pixels (petals, pollen, leaves, snow) drift down the page.

Inspired by [francisco.garden](https://francisco.garden/).

## Energy note

The footer says how much energy delivering the page took. The build measures what a first visit downloads (the page, styles, script and font, compressed as a static host serves them) and writes an estimate into the HTML. In the browser, `client/footprint.ts` replaces it with what this visit actually moved over the network, summed from the browser's resource timings, and says so when the visit came from the cache. Bytes become energy with the Sustainable Web Design Model v4 (`src/domain/footprint.ts`): 0.3 kWh per GB across data centres, networks and devices, operational and embodied, and 494 g CO₂e per kWh at the world average grid.

## Run it

```sh
bun install
bun run web:dev      # http://localhost:3000
bun run web:build    # static files in dist/
```

`dist/` is plain static HTML, CSS and one script, so any static host works. Asset paths are relative, so it also works under a sub-path like `/garden/`.

## Languages

English is the page at `/`; European Portuguese is built at `/pt/`. The content lives in `src/infrastructure/content/alexProfile.ts` (English) and `alexProfilePt.ts` (Portuguese), and the page's own labels in `ui.ts`. A link in the top bar switches language and remembers the choice; a first-time visitor whose browser is set to Portuguese is sent to `/pt/`. To add another language, add a profile and a `UI` entry, then render it in `src/apps/web/build.ts`.

## Deploy

Pushing to `main` runs `.github/workflows/pages.yml`: install, typecheck, lint, build, then publish `dist/` to GitHub Pages at https://alex-quiterio.github.io/garden/.

## Checks

```sh
bun run typecheck
bun run lint         # also enforces the layer dependency direction
```

## Shape

Layers depend inward only: `domain` ← `application` ← `infrastructure` ← `apps`. Imports use the `@domain/*`, `@application/*`, `@infrastructure/*` and `@apps/*` aliases.

| Layer | What lives there |
| --- | --- |
| `src/domain` | The profile model, the sky model (palettes, sun and moon position for any hour and season) and pixel helpers (dithering, ridges, sprites). No DOM. |
| `src/application` | `composePage`, the use case that turns a profile into the page. |
| `src/infrastructure` | The content (`content/alexProfile.ts`) and the HTML renderer. |
| `src/apps/web` | The build and dev scripts, the browser client (pixel scene, weather, toggle) and the CSS, split by concern. |

To change what the site says, edit `src/infrastructure/content/alexProfile.ts`.

## Notes

- Motion respects `prefers-reduced-motion`: the scene is drawn once and the toggle switches instantly.
- Headings use [Pixelify Sans](https://fonts.google.com/specimen/Pixelify+Sans) (SIL Open Font License), bundled in `src/apps/web/styles/fonts/` so the site makes no third-party requests.
