# Fleetwood Mac — Timeline & Lineups

A single-page, animated timeline of Fleetwood Mac's lineup changes from the band's
formation in 1967 through the final touring lineup. The page does not scroll
content in the conventional sense — instead, the user's scroll input advances a
"time cursor" that drives CSS animations: the year ticks forward, members slide
on and off stage as they join and leave the band, and album covers drift across
the stage as they're released.

Static HTML / CSS / JS. No framework. No build step. Deployed on
[Cloudflare Pages](https://pages.cloudflare.com/).

## Live site

This repo is wired up to Cloudflare Pages. Pushes to `main` deploy to production;
PRs get preview URLs.

## Quick start

```bash
# Serve locally with any static server, e.g.
python3 -m http.server 8080
# or
npx serve .
```

Then open <http://localhost:8080>.

There's no build step. Edit and refresh.

## Project structure

```
.
├── index.html              # Timeline page
├── about/index.html        # About page
├── assets/
│   ├── css/
│   │   ├── styles.css      # Global styles, design tokens
│   │   └── timeline.css    # Timeline / animation styles
│   ├── js/
│   │   ├── main.js         # Shared site bootstrap
│   │   ├── data.js         # Members + albums data (single source of truth)
│   │   └── timeline.js     # Scroll-driven timeline engine
│   └── favicon.svg
├── docs/
│   └── DESIGN.md           # Design rationale and animation model
├── IMPLEMENTATION_PLAN.md  # Phased build plan
├── _headers                # Cloudflare Pages caching headers
└── README.md
```

## How the animation works

The body is intentionally tall so that the browser's native scroll behaves
normally (mouse wheel, trackpad, touch, keyboard, screen-reader navigation all
work). The visible UI is `position: fixed` and pinned to the viewport. A small
JS engine reads `window.scrollY` and maps it to a fractional **year** between
`START_YEAR` (1967) and `END_YEAR` (2024). That year is exposed as a CSS custom
property (`--year`) and used by the renderer to:

1. Update the giant year display.
2. Show / hide each member chip based on their tenure window. Chips fade and
   translate in from the side when joining and out the opposite side when
   leaving.
3. Spawn an album cover at its release year that drifts across the stage and
   fades out over the next ~18 months of timeline time.
4. Cross-fade era backgrounds (Blues era, Classic era, Wilderness years,
   Reunion era, Final lineup).

Reduced-motion users (`prefers-reduced-motion: reduce`) get instant transitions
instead of animated ones.

See [docs/DESIGN.md](docs/DESIGN.md) for more detail and
[IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md) for the phased build plan.

## Data

Membership tenures and album release years are encoded in
[`assets/js/data.js`](assets/js/data.js) as plain ES module exports. To add a
member or album, edit that file — no other change is required.

## Deployment (Cloudflare Pages)

1. Connect the GitHub repo to a Cloudflare Pages project.
2. Build settings:
   - **Framework preset:** None
   - **Build command:** *(leave blank)*
   - **Build output directory:** `/`
3. Push to `main`. Done.

`_headers` sets long-cache headers for `/assets/*` and a short cache for HTML.

## Credits

Lineup history compiled from publicly available sources. This is a fan project
and is not affiliated with or endorsed by Fleetwood Mac or any of its members.

## License

Code is MIT-licensed. The band name, member names, and album titles are the
property of their respective owners and are used here for informational purposes.
