# Implementation Plan

A phased plan for building the Fleetwood Mac timeline site. Each phase
produces a working, deployable site; later phases polish and extend.

## Phase 0 — Project skeleton (done in starter)

- [x] Static site scaffold: `index.html`, `about/index.html`, `assets/`.
- [x] Cloudflare Pages compatible (no build step, root-served).
- [x] Favicon, base stylesheet, color-scheme aware.

## Phase 1 — Documentation & data model

- [x] `README.md` — project overview, structure, deployment.
- [x] `IMPLEMENTATION_PLAN.md` — this file.
- [x] `docs/DESIGN.md` — animation model and design tokens.
- [x] `assets/js/data.js` — `members[]` and `albums[]` as single source of
      truth. Each member has `id`, `name`, `role`, and one or more `tenures`
      (`[startYear, endYear]`). Each album has `year`, `title`, optional
      `colorA` / `colorB` for the placeholder cover gradient.

## Phase 2 — Static layout

- [x] `index.html`: header with band title and nav, `<main class="stage">`
      containing the year display, member layer, album layer, and era
      background layer. A tall `<div class="scroll-track">` provides the
      native scroll surface; the stage is `position: fixed`.
- [x] `assets/css/styles.css`: design tokens (colors, type, spacing) and
      shared layout for the site.
- [x] `assets/css/timeline.css`: stage layout and base styles for member
      chips and album covers (no animation yet — verifies geometry).

## Phase 3 — Scroll-driven engine

- [x] `assets/js/timeline.js`: read `window.scrollY` on `scroll` (passive,
      throttled with `requestAnimationFrame`) and compute a fractional year
      `currentYear ∈ [START, END]`. Expose as CSS custom property
      `--year` on `:root` and as a JS event for renderers.
- [x] Year display: render integer year and animate the digit transitions.
- [x] Era background: cross-fade between five gradient layers based on
      year band.

## Phase 4 — Member chips (the headline feature)

- [x] On init, create one chip per member, with `data-start` / `data-end`
      attributes per tenure (members with multiple tenures get multiple chips).
- [x] On each frame, set per-chip `--phase` (`enter` / `present` / `exit`)
      based on current year vs. tenure window. Use a soft window of ±0.5
      years so transitions feel smooth rather than instant.
- [x] CSS animations: chips slide in from the wing (left for "founder"
      members, right for "newcomer" members — alternating to keep the
      stage from getting lopsided), fade in, settle into place; reverse
      on exit.
- [x] Layout: flex row with `gap` and `flex-wrap`; chips are sized so up to
      ~6 fit on a desktop stage and reflow on mobile.
- [x] `prefers-reduced-motion`: skip slide and fade — toggle visibility only.

## Phase 5 — Album drift

- [x] On init, create one floating cover per album. Position is computed from
      `currentYear - album.year` so each cover drifts upward as time passes.
- [x] Visible window per cover: `[year, year + 1.75]`. Outside that range,
      `display: none` (so off-stage covers cost nothing).
- [x] Placeholder cover: pure SVG with title text on a per-album gradient.

## Phase 6 — Era backgrounds & polish

- [x] Five eras, each with its own gradient and accent color:
      - **Blues era** (1967–1974): cool indigo / olive.
      - **Classic era** (1975–1987): warm rose / gold.
      - **Wilderness years** (1988–1996): muted teal / charcoal.
      - **Reunion era** (1997–2017): purple / amber.
      - **Final chapter** (2018–): deep navy / silver.
- [x] Era label in the corner that swaps with a soft cross-fade.
- [x] Progress bar at the bottom showing `[1967 ─────●──── 2024]`.

## Phase 7 — Accessibility & UX

- [x] Keyboard: ArrowDown / Space / PageDown advance time; ArrowUp /
      PageUp rewind. Home / End jump to start / present.
- [x] Screen reader: a visually hidden `aria-live="polite"` region announces
      lineup changes and album releases as they pass.
- [x] Mobile: layout reflows; touch scroll already works because scroll is
      native.
- [x] `prefers-reduced-motion`: motion-light fallback.

## Phase 8 — Cloudflare Pages config

- [x] `_headers` with `Cache-Control: public, max-age=31536000, immutable`
      for `/assets/*` and `Cache-Control: public, max-age=300` for HTML.
- [ ] (Optional) `_redirects` if we add legacy URLs.

## Phase 9 — Future extensions (not in scope for first cut)

- [ ] Real album artwork (requires licensing review).
- [ ] Per-album track list / hover card.
- [ ] Member portraits (line-art avatars to avoid licensing issues).
- [ ] Audio snippets gated behind user gesture.
- [ ] Dark / light theme toggle in addition to `prefers-color-scheme`.
- [ ] "Pause time" button for reading without scrolling.
- [ ] Deep-linking: `?year=1977` jumps the timeline to that year.
- [ ] OpenGraph share image generated at build time.

## Risks & open questions

- **Album artwork licensing.** Placeholder SVGs for now. Real cover art is
  trademarked / copyrighted — defer until we have a license story.
- **Member portraits.** Same issue. Stick to typographic chips for v1.
- **Dates of joining / leaving.** Some are fuzzy (Brunning vs. McVie,
  Christine McVie's "officially joined" date). We use the most commonly
  cited year and leave a note in `data.js` where the reality is messier.
- **Mobile feel.** Scroll-jacked-style experiences can feel awkward on
  mobile. We use *native* scroll (just on a tall track), so this should
  feel normal — but watch for momentum-scroll overshoot.
