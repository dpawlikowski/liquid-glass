# Changelog

All notable changes to this project will be documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
This project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.3.0] — 2026-07-02

First public npm release as `@dpawlikowski/liquid-glass` (the unscoped `liquid-glass` name is reserved on npm).

### Fixed

- **Preset/"Drag stretch" selects silently went stale after hand-tuning a slider.** Picking e.g. "Elastic" and then nudging the Corner pull slider left the select still reading "Elastic" even though the live values no longer matched it — a misleading "what am I actually looking at?" state. The Preset and Drag stretch `<select>`s now compare live slider values against every named preset (`matchPreset()` in `demo/src/utils/presetMath.js`) and fall back to a disabled "Custom" option whenever nothing matches exactly. See `tests/preset-sync.test.js`.
- **Two independent sources of truth for the default drag-scale strength.** `demo/src/utils/dragMath.js` hardcoded its own `DRAG_SCALE_SENSITIVITY`/`DRAG_SCALE_MAX` fallback constants, duplicating (and risking drift from) `DRAG_DISTORTION_PRESETS[DRAG_DISTORTION_DEFAULT]` in `src/core/constants.js`. `dragMath.js` now imports those values directly instead of re-declaring them.
- **`Range`/`Select` controls in the Control Panel had no visible focus indicator**, unlike the seek bar's explicit `:focus-visible` treatment. Added matching `:focus-visible` outlines to both.
- **MediaPlayer's total-duration label was a hardcoded `"3:51"` string**, duplicating (and able to silently drift from) `TRACK_TOTAL_S`. Now derived via `fmt(TRACK_TOTAL_S)`.

- **Drag distortion (skew/scale squish, including every "Drag stretch" preset) never actually painted.** `GlassWindow.js` declares a static `transform: skewX(...) skewY(...) scale(...)` rule driven by `--drag-*` custom properties, but also runs `kfWindowFloat`, a CSS animation that separately animates `transform` (translateY, for the idle bobbing effect). `.is-dragging` only paused that animation (`animation-play-state: paused`) — a *paused* CSS animation still owns the animated property over the static declaration, so the drag skew/scale was computed correctly (verified independently) but the paint never reflected it; only the float animation's frozen translateY did. **Fix:** `.is-dragging` now fully detaches the animation shorthand (`animation: none`) instead of pausing it, handing `transform` back to the static rule for the duration of the drag. See `tests/drag-window-css.test.js` / `tests/drag-window-dom.test.js` and `docs/transparency-and-activation.md` ("Audit follow-up #4").
- **"Flat glass" and "Liquid glass" in Compare mode were nearly indistinguishable.** The flat card used `style={{ filter: "none" }}`, but the SVG refraction is carried by `backdrop-filter` (always included via `.liquid-glass:not(.liquid-glass--simple)` in `liquid-glass.css`), not the unrelated `filter` property — so the inline style did nothing and both cards refracted identically. **Fix:** a dedicated `FlatCmpItem` overrides `backdrop-filter` directly (plain blur+saturate, no `--lg-filter` reference) and hides the chromatic-edge pseudo-element; the "Liquid glass" card's border/chromatic-edge intensity was also boosted for a clearer side-by-side contrast. See `tests/compare-mode.test.js`.
- **The demo's core stylesheet wasn't loading at all.** `demo/index.html` linked `../src/core/liquid-glass.css`, a path resolved against the *served page's URL* rather than the file's location on disk — under Vite's `root: "demo"` that resolved to a nonexistent path and silently fell back to serving `index.html` as "CSS" (0 rules loaded). Every `.liquid-glass` visual — background, border, backdrop-filter, the `::before`/`::after` pseudo-elements — was absent everywhere in the app. This was the root cause of Compare mode showing bare text with no card, "Glass artifacts" appearing to do nothing, and drag-only mode's rest state looking like the background had vanished rather than just gone flatter. **Fix:** import the stylesheet as a JS module in `demo/src/main.jsx` instead of a `<link>` in `index.html` — resolved via Vite's module graph against the importing file, immune to server-root mismatches. See `docs/transparency-and-activation.md` ("Audit follow-up #2").
- **Control Panel visually blanketed the Player/Notifications windows.** All three dock to the right edge of the viewport; once the stylesheet bug above was fixed and the panel rendered its full ~13-row height, its `z-index: 20` sat directly on top of the `z-index: 10` windows for most of the viewport height. The panel now starts collapsed to just its header row, expandable via a toggle button, so it no longer overlaps anything by default.
- **Dragging could leave a window stuck mid-distortion.** `useDrag.js`'s `endDrag` skipped its cleanup entirely if the element ref was `null` at drag-end, and there was no recovery if a `pointerup`/`pointercancel` was ever dropped. Added a CSS-level reset of the `--drag-*` custom properties on `.is-hidden` (a window toggled off mid-drag can't reappear pre-skewed) and a 4-second dropped-pointerup safety net that force-completes the drag.
- **Optical sliders (Blur/Saturation/Opacity) were silently inert at rest.** `.liquid-glass` and the `--subtle`/`--vivid`/`--vision` preset classes declared their own resting `--lg-blur`/`--lg-saturate`/`--lg-opacity`/`--lg-border-opacity` directly on the element, which always shadows a value inherited from `:root` regardless of selector specificity — so writing these to `:root` from the demo's Control Panel had no visible effect outside drag-only mode. Resting values now live only on `:root`; presets were narrowed to shape-only variants (`--lg-radius`, `--lg-border-opacity`, `--lg-shadow`). See `tests/css-cascade.test.js` for the regression guard and `docs/transparency-and-activation.md` for the full writeup.
- **Stacked glass windows didn't refract each other; the refraction artifact read as weak.** `.liquid-glass__refraction` distorted a static copy of the page background, blind to any other DOM content (including other glass windows) behind a given element. Added a primary `backdrop-filter: var(--lg-filter) blur(...) saturate(...)` mode (feature-detected via `@supports`) that distorts the real, live composited backdrop, so several liquid-glass layers stacked on top of each other now correctly refract one another in paint order. The sprite remains as a fallback. See `docs/browser-support.md`.
- **Dragging a window from a corner produced a trapezoid shape with a "spongy" bounce back.** The drag skew/scale transform pivoted around the element's fixed center regardless of where it was grabbed. `useDrag.js` now derives the pivot from the actual grab point (`computeDragOrigin`) and feeds it into `transform-origin`.

### Added

- Configurable drag-return feel: `DRAG_RETURN_PRESETS` (`bouncy`/`smooth`/`snappy`) in `src/core/constants.js`, wired to the Control Panel's "Drag return" selector.
- Configurable drag skew/corner-pull strength via `--drag-skew-strength`/`--drag-corner-pull-strength` and the matching "Drag skew"/"Corner pull" sliders.
- Configurable drag-time **scale** stretch: `computeScale` (`dragMath.js`) now accepts sensitivity/max overrides, read from new `--drag-scale-sensitivity`/`--drag-scale-max` CSS vars, exposed as "Stretch scale"/"Stretch max" sliders.
- `DRAG_DISTORTION_PRESETS` / `DRAG_DISTORTION_DEFAULT` — named intensities (`none`/`subtle`/`elastic`/`wild`) bundling skew + corner-pull + scale into one choice, wired to the Control Panel's new "Drag stretch" selector. `none` disables the liquid stretch entirely (rigid, position-only drag); `elastic` restores the original, more pronounced "rubbery" squish for anyone who wants it back.
- `LIQUID_GLASS_LIMITS` — single source of truth (`{ min, max, step, default }`) for every user-tunable range (blur, refraction, saturation, opacity, drag skew/corner-pull/scale), so the Control Panel's slider ranges are declared once and are consumer-configurable via the public API instead of hardcoded per `<input>`.
- `PRESETS` / `PRESET_DEFAULT` — named `vivid`/`subtle`/`vision` combinations of blur/refraction/saturation/opacity. Selecting a preset in the demo now actually drives all four values at once instead of only relabeling the UI.
- `LiquidGlass` React props `pulseAmplitude`/`pulseDuration`, mapped to `--lg-pulse-amplitude`/`--lg-pulse-duration`; the `opacity` prop is now clamped to `OPACITY_MIN`–`OPACITY_MAX`.
- Re-exported `OPACITY_MIN`, `OPACITY_MAX`, `PULSE_DURATION_DEFAULT`, `PULSE_AMPLITUDE_DEFAULT`, `DRAG_ONLY_TRANSITION`, `DRAG_REFRACTION_BOOST`, `DRAG_RETURN_PRESETS`, `DRAG_RETURN_DEFAULT`, `LIQUID_GLASS_LIMITS`, `PRESETS`, `PRESET_DEFAULT`, `DRAG_DISTORTION_PRESETS`, `DRAG_DISTORTION_DEFAULT` from the public API.
- `docs/configuration.md` — single reference for every CSS variable, React prop, and JS export.
- Default refraction `scale` raised from 18 to 21 (still within the documented safe range) so the effect is visible without manual tuning.
- Visible "sun-glint" sweep added to Glass Artifacts mode (`GlobalStyles.js`) — a bright diagonal specular highlight periodically crosses the glass surface, on top of the existing drifting caustic color washes.
- Test coverage for previously-untested areas: the `LiquidGlass` React component's props (`tests/react-liquid-glass.test.js`), the `@supports(backdrop-filter)` live/sprite-fallback branch (`tests/backdrop-filter-support.test.js`), the stylesheet-import-as-module regression (`tests/main-css-import.test.js`), drag-time grab-point origin + refraction boost (`tests/drag-origin-refraction.test.js`), and the new preset/slider-desync fix (`tests/preset-sync.test.js`).

### Changed

- `OPACITY_MIN`/`OPACITY_MAX` widened from `0.12`–`0.85` to `0.04`–`1`, so both a barely-there glass and a fully opaque frosted card are reachable via the Opacity slider/prop.
- Default resting opacity lowered (58 → 38, and lower again per-preset) to match the lighter, more transparent look of the original v0.1.0 demo.
- Default drag skew/scale strength lowered (was tuned for a less "rubbery" feel by default) — still fully restorable via the `elastic`/`wild` `DRAG_DISTORTION_PRESETS`.

## [0.2.0] — 2026-07-01

### Added

- `filterDefaults` — public export of all default filter options. Users no longer need to hardcode magic numbers when referencing default `scale`, `baseFrequency`, etc.
- `SCALE_MIN` and `SCALE_MAX` exported from `liquid-glass` — exposes the internal clamp range for displacement scale.
- `src/core/constants.js` — single source of truth for all library magic numbers with named, documented exports.
- React `LiquidGlass` component now injects the SVG filter lazily on first render via an idempotent `ensureFilter()` helper with per-id deduplication.
- Full JSDoc on all public API functions and TypeScript declarations.
- Detailed z-index layer map comment in `liquid-glass.css`.
- `CHANGELOG.md` added to published package `files`.

### Changed

- `smoke-check.js` fully rewritten — now validates required files, all six public exports, ten CSS selectors, package export map shape, and demo integrity.
- `.gitignore` updated to exclude `dist-demo/`.
- `package.json` — author field added, `CHANGELOG.md` included in published `files`, keywords extended, repository and homepage fields added.

### Demo

- Migrated from vanilla JS to React 18 + styled-components.
- Four independent draggable glass windows: Hero, Media Player, Clock, Notifications.
- Velocity-based drag squish distortion via CSS custom properties (`--drag-skew-x/y`, `--drag-scale`).
- Spring-back animation on drag release (`cubic-bezier(0.34, 1.56, 0.64, 1)`).
- Glass artifacts mode: caustic light spots + rainbow chromatic highlights via `body.glass-artifacts`.
- Float animation pause control.
- Background scene switcher (Gradient, Aurora, Mesh, Dark).
- All design tokens centralised in `theme.js` — no hardcoded hex values in components.
- `windows.config.js` — single source of truth for window ids, labels, and animation delays.
- `dragMath.js` — pure drag math functions shared between the `useDrag` hook and the test suite.

### Tests

- `tests/constants.test.js` — 13 new tests covering `SCALE_MIN/MAX`, `FREQUENCY_PEAK_RATIO`, `FILTER_REGION_MARGIN/SIZE`, `DEFAULT_FILTER_ID`, and every `FILTER_DEFAULTS` property.
- `tests/drag-distortion.test.js` — 18 tests for drag math functions and boundary constants.
- `tests/inject-filter.test.js` — rewritten to import constant values from the library instead of duplicating them.

## [0.1.0] — 2026-06-30

### Added

- Core CSS surface (`liquid-glass.css`) with `backdrop-filter`, SVG displacement, chromatic edge aberration, and sheen gradient.
- SVG turbulence filter injected into the document via `injectLiquidGlassFilter`.
- `updateLiquidGlassFilter` — live update of scale and baseFrequency without re-injection.
- `setLiquidGlassMotion` — toggle animated turbulence on/off; respects `prefers-reduced-motion` at injection time.
- Three built-in presets: `subtle`, `vivid`, `vision`.
- Optional `.liquid-glass__refraction` pseudo-layer for scene-matched backdrop refraction.
- React component (`liquid-glass/react`) with `intensity`, `refractive`, `as`, and `filterId` props.
- Full TypeScript declarations for all public exports.
- Dev server (`npm run dev`) serving the interactive demo at `http://localhost:4173/demo/`.
- Smoke-check script (`npm run check`) validating required files and public API surface.
- Unit tests (`npm test`) using Node's built-in test runner and `happy-dom`.
- MIT license.
