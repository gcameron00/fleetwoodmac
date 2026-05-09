// Scroll-driven timeline engine for Fleetwood Mac history.
// Maps native scroll position → fractional year → DOM updates.
//
// Architecture
// ------------
// 1. The body is made tall via min-height (years × pixels-per-year) so the
//    browser's native scroll behavior is preserved. The .stage element is
//    position: fixed and pinned to the viewport.
// 2. On every scroll, we compute year = START + scrollProgress × (END - START)
//    and dispatch a tick to per-feature renderers (year display, era layer,
//    chips, albums, progress bar, sr-announcer).
// 3. All work happens inside a single requestAnimationFrame coalescer so
//    fast scroll wheels can't queue up redundant work.

import { START_YEAR, END_YEAR, ERAS, MEMBERS, ALBUMS } from "./data.js";

const PIXELS_PER_YEAR = 150;     // tune: bigger = slower scroll-through-time
const TRANSITION_HALF = 0.5;     // years of fade window on either side of a tenure
const ALBUM_WINDOW = 1.75;       // years an album cover stays on stage
const ALBUM_LANES = 5;           // horizontal lanes for album positioning

const root = document.documentElement;

/* ---------- utilities ---------- */

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const lerp  = (a, b, t)   => a + (b - a) * t;
const smoothstep = (t)    => (t = clamp(t, 0, 1), t * t * (3 - 2 * t));
const prefersReducedMotion = () =>
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

/* ---------- scroll → year ---------- */

function scrollProgress() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  if (max <= 0) return 0;
  return clamp(window.scrollY / max, 0, 1);
}

function currentYear() {
  return START_YEAR + scrollProgress() * (END_YEAR - START_YEAR);
}

/* ---------- year display ---------- */

function makeYearDisplay() {
  const el = document.querySelector(".year-display");
  return {
    update(year) {
      const intYear = Math.floor(year);
      if (el.dataset.year !== String(intYear)) {
        el.dataset.year = String(intYear);
        el.textContent = String(intYear);
      }
    },
  };
}

/* ---------- era backgrounds + label ---------- */

function makeEraLayer() {
  const layer = document.querySelector(".era-layer");
  const label = document.querySelector(".era-label");
  // One div per era, pre-rendered.
  layer.innerHTML = ERAS.map(e => `<div class="era era--${e.id}" data-id="${e.id}"></div>`).join("");
  const eras = ERAS.map(e => ({
    ...e,
    el: layer.querySelector(`.era--${e.id}`),
    center: (e.start + e.end) / 2,
    half: Math.max(2, (e.end - e.start) / 2 + 1),
  }));
  return {
    update(year) {
      let active = eras[0];
      for (const e of eras) {
        const distance = Math.abs(year - e.center);
        const opacity = clamp(1 - distance / (e.half * 1.4), 0, 1);
        e.el.style.opacity = opacity.toFixed(3);
        if (year >= e.start && year <= e.end) active = e;
      }
      if (label.dataset.era !== active.id) {
        label.dataset.era = active.id;
        label.textContent = active.label;
      }
    },
  };
}

/* ---------- member chips ---------- */

function makeLineup() {
  const lineup = document.querySelector(".lineup");
  // One chip per (member, tenure) pair so a returning member can re-enter.
  const chips = [];
  for (const m of MEMBERS) {
    for (const [start, end] of m.tenures) {
      const chip = document.createElement("div");
      chip.className = "chip";
      chip.dataset.wing = m.wing;
      chip.dataset.member = m.id;
      chip.dataset.start = String(start);
      chip.dataset.end = String(end);
      chip.dataset.phase = "before";
      chip.innerHTML = `
        <span class="chip__name">${m.name}</span>
        <span class="chip__role">${m.role}</span>
      `;
      lineup.appendChild(chip);
      chips.push({ el: chip, start, end });
    }
  }

  // Stable sort: members already roughly chronological; we re-sort each tick
  // so present chips appear in tenure-order on stage.
  function reorder(year) {
    const present = chips
      .filter(c => year >= c.start - TRANSITION_HALF && year <= c.end + TRANSITION_HALF)
      .sort((a, b) => a.start - b.start);
    for (let i = 0; i < present.length; i++) {
      // Use CSS order; cheaper than rewriting child order.
      present[i].el.style.order = String(i);
    }
  }

  let lastReorderYear = null;

  return {
    update(year) {
      // Reorder once per integer year (avoids style thrash).
      const yi = Math.floor(year);
      if (yi !== lastReorderYear) {
        lastReorderYear = yi;
        reorder(year);
      }

      for (const c of chips) {
        const { start, end, el } = c;
        let phase, t = 1;
        if (year < start - TRANSITION_HALF) {
          phase = "before";
        } else if (year < start) {
          phase = "entering";
          t = smoothstep((year - (start - TRANSITION_HALF)) / TRANSITION_HALF);
        } else if (year <= end) {
          phase = "present";
        } else if (year <= end + TRANSITION_HALF) {
          phase = "exiting";
          t = 1 - smoothstep((year - end) / TRANSITION_HALF);
        } else {
          phase = "after";
        }
        if (el.dataset.phase !== phase) el.dataset.phase = phase;
        el.style.setProperty("--t", t.toFixed(3));
      }
    },
    members() { return chips; },
  };
}

/* ---------- album drift ---------- */

function albumLaneOffset(index) {
  // Spread lanes across the stage center, alternating left/right of center
  // so the year display in the middle stays unobstructed.
  const lane = index % ALBUM_LANES;             // 0..N-1
  // Map lane to a percentage offset from center; lanes are pushed outward.
  // 5 lanes → offsets like [-32, -18, +18, +32, -42] (deterministic-ish).
  const offsets = [-32, +32, -22, +22, -42, +42, -12, +12];
  return offsets[lane % offsets.length];
}

function makeAlbums() {
  const layer = document.querySelector(".album-layer");
  const items = ALBUMS.map((album, i) => {
    const el = document.createElement("article");
    el.className = "album";
    el.style.setProperty("--colorA", album.colorA);
    el.style.setProperty("--colorB", album.colorB);
    if (album.accent) el.style.color = album.accent;
    el.style.setProperty("--x", `calc(50% + ${albumLaneOffset(i)}%)`);
    el.style.setProperty("--rot", `${((i * 53) % 11) - 5}deg`);
    el.dataset.hidden = "true";
    el.innerHTML = `
      <span class="album__year">${album.year}</span>
      <div>
        <span class="album__title">${album.title}</span>
        ${album.subtitle ? `<span class="album__subtitle">${album.subtitle}</span>` : ""}
      </div>
    `;
    layer.appendChild(el);
    return { el, year: album.year, title: album.title };
  });

  return {
    update(year) {
      for (const a of items) {
        const local = year - a.year;
        if (local < 0 || local > ALBUM_WINDOW) {
          if (a.el.dataset.hidden !== "true") a.el.dataset.hidden = "true";
          continue;
        }
        if (a.el.dataset.hidden === "true") a.el.dataset.hidden = "false";
        // Normalized 0..1 across the visible window.
        const u = local / ALBUM_WINDOW;
        // y: drift from +28vh (below) up to -28vh (above) of stage center.
        const y = lerp(28, -28, u);
        // alpha: bell curve, peak at u=0.45.
        const peak = 0.45;
        const sigma = 0.28;
        const alpha = Math.exp(-Math.pow((u - peak) / sigma, 2));
        a.el.style.setProperty("--y", `${y}vh`);
        a.el.style.setProperty("--alpha", alpha.toFixed(3));
      }
    },
    items() { return items; },
  };
}

/* ---------- progress bar ---------- */

function makeProgress() {
  const fill = document.querySelector(".progress__fill");
  const cursor = document.querySelector(".progress__cursor");
  return {
    update(year) {
      const pct = ((year - START_YEAR) / (END_YEAR - START_YEAR)) * 100;
      const v = `${pct.toFixed(2)}%`;
      fill.style.setProperty("--progress-pct", v);
      cursor.style.setProperty("--progress-pct", v);
    },
  };
}

/* ---------- screen-reader announcer ---------- */

function makeAnnouncer(lineup, albums) {
  const live = document.querySelector(".sr-live");
  // Build a flat list of events (chronologically sorted) with formatted text.
  const events = [];
  for (const m of MEMBERS) {
    for (const [start, end] of m.tenures) {
      events.push({ year: start, text: `${m.name} joins on ${m.role.toLowerCase()}.` });
      if (end < END_YEAR) events.push({ year: end + 0.05, text: `${m.name} leaves the band.` });
    }
  }
  for (const a of ALBUMS) {
    events.push({ year: a.year + 0.05, text: `Album released: ${a.title}.` });
  }
  events.sort((p, q) => p.year - q.year);

  let lastIndex = -1;
  return {
    update(year) {
      // Find the most recent event at or before the current year.
      let idx = lastIndex;
      while (idx + 1 < events.length && events[idx + 1].year <= year) idx++;
      while (idx > -1 && events[idx].year > year) idx--;
      if (idx !== lastIndex && idx >= 0) {
        live.textContent = events[idx].text;
        lastIndex = idx;
      }
    },
  };
}

/* ---------- main ---------- */

function setTrackHeight() {
  const years = END_YEAR - START_YEAR;
  document.body.style.minHeight = `${window.innerHeight + years * PIXELS_PER_YEAR}px`;
}

function init() {
  setTrackHeight();
  if (prefersReducedMotion()) document.body.dataset.reducedMotion = "true";

  const yearDisplay = makeYearDisplay();
  const eraLayer    = makeEraLayer();
  const lineup      = makeLineup();
  const albums      = makeAlbums();
  const progress    = makeProgress();
  const announcer   = makeAnnouncer(lineup, albums);

  let queued = false;
  function tick() {
    queued = false;
    const year = currentYear();
    root.style.setProperty("--year", year.toFixed(3));
    yearDisplay.update(year);
    eraLayer.update(year);
    lineup.update(year);
    albums.update(year);
    progress.update(year);
    announcer.update(year);

    // Hide the scroll hint after the user has moved past the start.
    if (year > START_YEAR + 0.5) {
      document.querySelector(".scroll-hint")?.setAttribute("data-hidden", "true");
    }
  }

  function onScroll() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(tick);
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", () => {
    setTrackHeight();
    onScroll();
  });

  tick();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init, { once: true });
} else {
  init();
}
