# Usage

## CSS-only

Add the SVG filter once in the document, load `liquid-glass.css`, then apply `.liquid-glass`.

```html
<div class="liquid-glass liquid-glass--vivid">
  <span class="liquid-glass__refraction" aria-hidden="true"></span>
  <div class="liquid-glass__content">Glass content</div>
</div>
```

Use `--lg-scene-background` on the element or a parent when you want the refractive layer to mirror a known scene background.

## JavaScript

```js
import {
  injectLiquidGlassFilter,
  updateLiquidGlassFilter,
  setLiquidGlassMotion,
  filterDefaults,
} from "@dpawlikowski/liquid-glass";

// Use filterDefaults instead of hardcoding values like 18 or 0.008.
injectLiquidGlassFilter({ scale: filterDefaults.scale });

updateLiquidGlassFilter("liquid-glass-filter", { scale: 14 });
setLiquidGlassMotion("liquid-glass-filter", false);
```

## React

```jsx
import "@dpawlikowski/liquid-glass/css";
import { LiquidGlass } from "@dpawlikowski/liquid-glass/react";

<LiquidGlass intensity="vivid" style={{ "--lg-radius": "28px" }}>
  Glass content
</LiquidGlass>
```

## Performance notes

Keep displacement under `25`, especially in Safari. Prefer one or two large liquid glass panels over many animated panels.
