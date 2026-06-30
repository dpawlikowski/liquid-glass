# liquid-glass

[![npm](https://img.shields.io/npm/v/liquid-glass)](https://www.npmjs.com/package/liquid-glass)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Bundle size](https://img.shields.io/bundlephobia/minzip/liquid-glass)](https://bundlephobia.com/package/liquid-glass)

Pure CSS and SVG liquid glass refraction effect inspired by iOS and visionOS. No WebGL. No canvas. No runtime dependencies for the core effect.

- Refraction via `feDisplacementMap` on a duplicated scene layer
- Chromatic edge aberration through `mix-blend-mode: screen` pseudo-elements
- Animated turbulence that auto-disables for `prefers-reduced-motion`
- `backdrop-filter` blur and saturation on the glass surface
- Three presets (`subtle`, `vivid`, `vision`) with full CSS variable override
- React component with TypeScript declarations included

## Quick start

```html
<link rel="stylesheet" href="node_modules/liquid-glass/src/core/liquid-glass.css">

<div class="liquid-glass liquid-glass--vivid">
  <span class="liquid-glass__refraction" aria-hidden="true"></span>
  <div class="liquid-glass__content">
    Hello
  </div>
</div>

<script type="module">
  import { injectLiquidGlassFilter } from "liquid-glass";
  injectLiquidGlassFilter();
</script>
```

Set `--lg-scene-background` to match your page background for strongest refraction:

```css
.liquid-glass {
  --lg-scene-background: url("./your-background.svg");
}
```

## Presets

| Class | Description |
|---|---|
| `liquid-glass--subtle` | Minimal blur, low opacity — for chrome and overlays |
| `liquid-glass--vivid` | Default — strong saturation, sharp refraction |
| `liquid-glass--vision` | visionOS-style with large radius and deep shadow |

## CSS variables

| Variable | Default | Description |
|---|---|---|
| `--lg-blur` | `8px` | `backdrop-filter` blur radius |
| `--lg-saturate` | `180%` | `backdrop-filter` saturation |
| `--lg-opacity` | `0.58` | White tint fill opacity |
| `--lg-radius` | `24px` | Border radius |
| `--lg-border-opacity` | `0.45` | Top/side border alpha |
| `--lg-tint` | `255 255 255` | Tint color (RGB, space-separated) |
| `--lg-shadow` | `0 22px 70px …` | Box shadow |
| `--lg-scene-background` | `transparent` | Background painted on `.liquid-glass__refraction` |

## JavaScript API

```js
import {
  injectLiquidGlassFilter,
  setLiquidGlassMotion,
  updateLiquidGlassFilter
} from "liquid-glass";

// Inject once — idempotent, safe to call multiple times.
injectLiquidGlassFilter({ scale: 18 });

// Live-update without re-injection.
updateLiquidGlassFilter("liquid-glass-filter", { scale: 14 });

// Pause / resume the turbulence animation.
setLiquidGlassMotion("liquid-glass-filter", false);
```

`scale` is clamped to `0–25` to avoid Safari rendering artifacts.

### `injectLiquidGlassFilter(options?)`

| Option | Default | Description |
|---|---|---|
| `id` | `"liquid-glass-filter"` | SVG filter element id |
| `baseFrequency` | `0.008` | `feTurbulence` base frequency |
| `numOctaves` | `2` | Turbulence octaves |
| `scale` | `18` | `feDisplacementMap` scale (clamped to 25) |
| `seed` | `7` | Noise seed |
| `animate` | `true` | Animate turbulence frequency |
| `duration` | `"7s"` | Animation cycle duration |

## React

```jsx
import "liquid-glass/css";
import { LiquidGlass } from "liquid-glass/react";

<LiquidGlass intensity="vision" style={{ "--lg-radius": "36px" }}>
  Settings
</LiquidGlass>
```

### Props

| Prop | Default | Description |
|---|---|---|
| `intensity` | `"vivid"` | Preset class: `"subtle"`, `"vivid"`, `"vision"`, or a custom suffix |
| `refractive` | `true` | Include `.liquid-glass__refraction` layer |
| `as` | `"div"` | Root element type |
| `filterId` | `"liquid-glass-filter"` | SVG filter id used for injection |
| `style` | — | Merged with CSS variable overrides |

All other props are forwarded to the root element.

## Demo

```sh
npm run dev
```

Open `http://localhost:4173/demo/` — drag the glass card, adjust presets and filter parameters live.

## Browser support

| Browser | Status |
|---|---|
| Chrome / Edge 105+ | Full |
| Safari 16+ | Full (keep scale ≤ 18 to avoid artifacts) |
| Firefox 103+ | Full |
| Browsers without `backdrop-filter` | Graceful fallback to opaque tint |

## Performance notes

- Keep `scale` between `12` and `18` for best cross-browser results.
- Use animated refraction for one or two hero surfaces, not every card.
- Use `refractive={false}` (React) or omit `.liquid-glass__refraction` when exact backdrop mirroring is not required.
- Test on a mid-range phone — SVG turbulence has real CPU/GPU cost.

## Development

```sh
npm install
npm test        # Unit tests (node:test + happy-dom)
npm run check   # Smoke check — validates required files and public API
npm run dev     # Interactive demo server
```

## License

MIT © 2026
