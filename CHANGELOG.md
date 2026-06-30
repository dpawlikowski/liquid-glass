# Changelog

All notable changes to this project will be documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
This project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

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
