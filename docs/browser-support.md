# Browser support

The baseline glass surface uses `backdrop-filter` and SVG filters. Modern Chromium, Safari and Firefox builds support the needed primitives, but visual output differs between engines, and one capability splits browsers into two real refraction modes.

## Two refraction modes

`liquid-glass` always tries the stronger mode first and falls back automatically — there is no configuration needed to get the best available result.

1. **Live backdrop mode** (preferred). Engines that accept an SVG filter reference inside `backdrop-filter` (`backdrop-filter: url(#liquid-glass-filter) blur(...) saturate(...)`) get true distortion of whatever is actually painted behind the element at that moment — photos, video, animated gradients, and **other liquid-glass windows stacked underneath**. Detected via `@supports (backdrop-filter: url("#liquid-glass-filter"))`.
2. **Refraction sprite fallback**. Engines that support `backdrop-filter` but reject an SVG filter reference inside it fall back to `.liquid-glass__refraction`: a duplicated copy of the page's scene background, distorted with the same SVG filter via the regular (non-backdrop) `filter` property, and layered behind the content. This only reflects the static `--lg-scene-background` image, not other elements behind the glass — overlapping glass windows won't refract each other in this mode, just the page background.

Check which mode is active in a given browser with devtools: if `.liquid-glass__refraction` computes to `display: none`, live backdrop mode is active.

## Known constraints

- Safari can show artifacts with high `feDisplacementMap` values. The library clamps `scale` to `SCALE_MAX` (25); the default (`FILTER_DEFAULTS.scale`, 21) stays comfortably under that.
- SVG filters affect the element source. In sprite-fallback mode, refracting a backdrop requires a duplicated scene layer via `.liquid-glass__refraction`, which the demo wires up automatically through `--lg-scene-background`.
- `prefers-reduced-motion: reduce` disables the wave animation and other CSS transitions.
- Arbitrary page layouts using sprite-fallback mode may need a custom duplicated background layer (`--lg-scene-background`) for the strongest refractive result, since that mode can't see live DOM content.
