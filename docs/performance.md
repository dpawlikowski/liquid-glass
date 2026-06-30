# Performance

`liquid-glass` is intentionally built without WebGL and canvas, but SVG turbulence and displacement still have a real rendering cost.

## Defaults

- Keep displacement scale around `12-18`.
- Avoid values above `25`, especially in Safari.
- Prefer static glass for dense interfaces.
- Use animated refraction for one or two hero surfaces, not every card in a dashboard.

## Production checklist

- Respect `prefers-reduced-motion`.
- Keep refractive panels reasonably small.
- Test on a mid-range phone, not only on a desktop browser.
- Use the `simple` mode when the exact backdrop refraction is not important.
