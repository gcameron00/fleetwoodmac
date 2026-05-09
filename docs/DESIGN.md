# Design notes

## Goal

Make the history of Fleetwood Mac legible at a glance. The user advances
through time by scrolling, and the page responds: members appear and
disappear, albums drift past, eras shift in tone. No page refresh. No
clicks needed.

## Why scroll, not buttons

Time is a one-dimensional thing, and scroll is a one-dimensional input.
The mapping is direct and feels physical. Buttons would force the user
to think in events ("next era") instead of duration ("the years between
*Tusk* and *Mirage* felt empty").

## Why native scroll, not scroll-jacking

A common pattern for "pinned animation" sites is to capture wheel events
and synthesize a virtual scroll. This breaks:

- Touch scroll on mobile (overshoot, momentum, edge bounce).
- Keyboard navigation (PageDown, arrow keys).
- Screen-reader focus traversal.
- Accessibility tooling that expects a real scroll position.

Instead, we make the **document tall** (a few thousand pixels of empty
scroll-track) and pin the visible UI with `position: fixed`. The browser
does what it knows how to do; we just read `scrollY`.

## Time mapping

```
year = START + (scrollY / scrollMax) * (END - START)
```

`START = 1967`, `END = 2024`. `scrollMax = scrollHeight - innerHeight`.

The fractional year is exposed two ways:

- A CSS custom property `--year` on `:root` (for any CSS that wants to
  interpolate based on time — currently used by the year display and
  era backgrounds).
- A custom JS event `timeline:tick` carrying `{year}` (for the
  imperative renderers — chips and albums).

## Member chip lifecycle

For each `(member, tenure)` pair we emit one chip with `data-start` and
`data-end`. On every tick we compute:

```
phase =
  year < start - 0.5         → 'before'   (display: none)
  start - 0.5 ≤ year < start → 'entering' (translateX from wing, fade in)
  start ≤ year ≤ end         → 'present'  (settled)
  end < year ≤ end + 0.5     → 'exiting'  (translateX off-stage, fade out)
  year > end + 0.5           → 'after'    (display: none)
```

The 0.5-year transition window is what makes the morphing feel like
*morphing* rather than a hard cut. With `prefers-reduced-motion`, the
windows collapse to zero and chips toggle instantly.

Members with multiple tenures (Lindsey, Stevie, Christine) get one chip
per tenure. The chip wing direction (left vs. right) is set per chip so
that returning members can re-enter from the same side they left.

## Album drift

Each album cover is rendered when `year ∈ [release, release + 1.75]` and
positioned by:

```
local = year - release            // 0 .. 1.75
y     = (1 - local / 1.75) * H    // top to bottom of stage
opacity = bell(local)             // peaks around 0.5
```

That gives a "release → peak → fade" arc that feels like the album is
having its moment, then making room for the next.

## Era backgrounds

Five overlapping `<div>`s, each with a fixed gradient. Their opacity is a
function of how far the current year is from the era's center:

```
opacity = max(0, 1 - |year - center| / halfWidth)
```

So adjacent eras cross-fade smoothly. The whole thing is one stack, no
JS layout reads.

## Why no framework

- The data model is tiny (~20 members, ~17 albums).
- The render is one DOM update per frame, computed from a single number.
- A framework's reconciliation cost is pure overhead here.
- Cloudflare Pages prefers static; no build step = faster deploys.

## Performance budget

- One `requestAnimationFrame` callback per scroll, no work otherwise.
- Member chips and album covers are created once at init and toggled with
  `display: none` when off-stage. No DOM thrash.
- All animations are `transform` + `opacity` only — composited on the GPU.
- Total JS is well under 10 KB unminified.

## Accessibility

- `aria-live="polite"` region announces "Stevie Nicks joined", "*Rumours*
  released" etc. as the year crosses those thresholds.
- The timeline itself is keyboard-driven via the browser's normal scroll
  bindings (Space, PageDown, arrows).
- `prefers-reduced-motion: reduce` swaps animated transitions for instant
  ones.
- Member chips include role text (e.g. "Guitar / Vocals") so screen-reader
  users get the same information sighted users get from the chip's color.
