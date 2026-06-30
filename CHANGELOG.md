# Changelog

All notable changes to this project will be documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
This project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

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
