# Browser support

The baseline glass surface uses `backdrop-filter` and SVG filters. Modern Chromium, Safari and Firefox builds support the needed primitives, but visual output differs between engines.

## Known constraints

- Safari can show artifacts with high `feDisplacementMap` values. Keep scale between `12` and `18` by default.
- SVG filters affect the element source. To refract a backdrop, use a duplicated scene layer via `.liquid-glass__refraction`.
- `prefers-reduced-motion: reduce` should disable visible wave animation in production builds.
- The demo uses a mirrored scene background through `--lg-scene-background`; arbitrary page layouts may need a custom duplicated layer for the strongest refractive result.
