# Variable transparency & drag-only activation — design notes

Research summary behind the `transparency` / `activateOn` / artifact-motion
features, and the options considered.

## Variable transparency

Three ways to make glass "sometimes more, sometimes less transparent" were
considered:

| Approach | Pros | Cons | Chosen |
|---|---|---|---|
| JS-driven opacity (rAF loop / interval) | Full control, easy to randomize | Constant main-thread work, jank risk, fights React re-renders | No |
| CSS `@property` + `@keyframes` on `--lg-opacity` | GPU/compositor-friendly, free with `prefers-reduced-motion`, zero JS | Needs typed custom property for smooth interpolation | **Yes** |
| Per-frame canvas/WebGL opacity | Most flexible (noise-driven) | Way over-engineered for a CSS effect library | No |

Shipped as **named variants** rather than a single boolean, since real UIs
need different intensities in different places:
- `static` — current fixed-opacity behavior (default, no regression)
- `pulse-subtle` — ±0.1 swing, 8s period — ambient surfaces (panels, cards)
- `pulse-vivid` — ±0.24 swing, 4s period — call-attention surfaces (now-playing widgets, alerts)

`--lg-opacity` had to be registered via `@property` (`syntax: "<number>"`)
because unregistered custom properties don't interpolate in keyframes — they
jump between defined values instead of easing.

## Drag-only activation

Two designs were considered for "glass only while dragging":

1. **Per-element opt-in class** (`liquid-glass--drag-only`, shipped in core
   CSS) — flat at rest, restores the full effect when the element also has
   `.is-dragging` (already toggled by drag handlers). Library-level, works
   for any consumer with their own drag implementation.
2. **App-wide toggle** — a body-level class (`lg-drag-only`) that applies the
   same flat/restore rule to every `.glass-window` in the demo, so the
   control panel can switch behavior for all windows at once without
   threading a prop through each window component.

Both were kept: (1) ships in the library for per-element control via the
React `activateOn="drag"` prop; (2) is demo-only wiring built on the same
CSS variables (`--lg-blur-active`, `--lg-saturate-active`,
`--lg-opacity-active`) so "drag-only" always restores the *current*
slider-configured look rather than a hardcoded default.

Non-draggable demo elements (e.g. the control panel itself) simply render
flat under drag-only mode — there is no drag event to ever re-trigger them,
which is expected, not a bug.

## "Artifacts" — making it feel alive

The existing `glass-artifacts` mode only changed static colors/gradients.
Added `@keyframes lg-caustic-drift`, a slow `background-position` drift on
the chromatic-fringe layer, so the highlight visibly moves instead of
sitting frozen — closer to how light caustics behave through real glass.
Kept slow (9s) and subtle so it doesn't compete with content legibility, and
is still killed entirely under `prefers-reduced-motion` (existing global
rule in `liquid-glass.css`).

## Drag-direction geometry deformation

Beyond the existing velocity-based skew/scale (`dragMath.js`), added
`computeCornerPull(vx, vy)`: a small asymmetric border-radius bias — the
leading corners (direction of travel) tighten, the trailing corners loosen.
Layered on top of skew/scale rather than replacing it, this breaks the
"perfectly rigid rectangle" look of a pure skew transform, reading more like
a liquid being dragged through space. Magnitude is speed-based and clamped
(`DRAG_CORNER_PULL_MAX`), independent of direction sign, so fast diagonal
drags don't produce an unbounded distortion.

Separately, `useDrag.js` now also nudges the SVG refraction filter's
displacement `scale` up by `DRAG_REFRACTION_BOOST` for the duration of the
drag (reading the *current* scale off the live filter so it composes with
whatever the user has configured), reverting on release — ties the
existing `updateLiquidGlassFilter` API into the interaction instead of
leaving it purely for static configuration.

## Audit follow-up: cascade bug, real backdrop refraction, trapezoid fix

A later pass audited the shipped behavior against the design above and found
the optical sliders (Blur/Saturation/Opacity) had silently stopped doing
anything at rest. Root cause, fix, and the related drag-distortion polish are
recorded here so the reasoning isn't lost.

**The bug.** `.liquid-glass` declared its own resting `--lg-blur`,
`--lg-saturate`, `--lg-opacity`, `--lg-border-opacity` directly on the class.
A custom property declared on the matching element always wins over a value
inherited from an ancestor (here, `:root`), regardless of selector
specificity — inheritance only kicks in when the element itself doesn't set
the property. So writing `--lg-blur` to `:root` from the demo's slider
handler had no visible effect; the per-element declaration always shadowed
it. The same problem existed one layer up: the `--subtle`/`--vivid`/`--vision`
preset classes also hardcoded these three properties, so even after fixing
the base rule, any window carrying a preset class would still ignore the
sliders. **Fix:** the resting values now live only on `:root` (true
inherited defaults), and presets were narrowed to shape-only variants
(`--lg-radius`, `--lg-border-opacity`, `--lg-shadow`) — see
`tests/css-cascade.test.js` for the regression guard, which reads the CSS
source directly since this project has no full CSS-engine test environment.

**Refraction was sampling a screenshot, not the scene.** The
`.liquid-glass__refraction` sprite distorts a *static copy* of the page
background (`--lg-scene-background`) — it has no way to see other DOM
content, including other glass windows stacked underneath. Meanwhile
`backdrop-filter` (the blur/saturate layer) samples the real, live
composited backdrop. Stacking several glass windows therefore produced a
visible mismatch: the blur/saturate layer picked up the window behind it,
the refraction sprite didn't, and the artifact in general read as weak
because its source image (a single static background) carries far less
detail than the live page. **Fix:** route the SVG filter through
`backdrop-filter` directly (`backdrop-filter: var(--lg-filter) blur(...)
saturate(...)`) wherever the engine accepts a filter reference there,
detected via `@supports`. That makes the displacement act on the real
backdrop — other glass windows included — so stacked glass composites
correctly in paint order with no extra wiring. The sprite remains as the
fallback for engines that support `backdrop-filter` but reject an SVG filter
inside it. See `docs/browser-support.md`.

**Trapezoid + "spongy" return when dragging from a corner.** The drag squish
(`skewX`/`skewY`/`scale`) was applied around the element's default
`transform-origin` (its center) no matter where the pointer grabbed it.
Grabbing a corner and skewing around the center swings the *opposite*
corner the most, which reads as the window collapsing into a trapezoid
instead of being pulled from where it was actually grabbed. The return
transition used a single fixed overshoot easing
(`cubic-bezier(0.34, 1.56, 0.64, 1)`), which is the "bounce past target and
settle back" curve some found too springy, with no way to change it.
**Fix:** `useDrag.js` now computes the grab point as a percentage of the
element's bounding rect (`computeDragOrigin`) and writes it to
`--drag-origin-x`/`--drag-origin-y`, which `GlassWindow.js` feeds into
`transform-origin` — the squish now pivots around the actual grab point.
The return easing/duration are also configurable
(`DRAG_RETURN_PRESETS` in `src/core/constants.js`: `bouncy` — the original
overshoot curve, `smooth` and `snappy` — critically-damped, no overshoot, at
two speeds), wired to the Control Panel's "Drag return" selector. Skew
strength and corner-pull strength (`dragMath.js`'s `DRAG_SKEW_STRENGTH` /
`DRAG_CORNER_PULL_STRENGTH`) are likewise overridable per-drag via
`--drag-skew-strength` / `--drag-corner-pull-strength`, exposed as the
"Drag skew" / "Corner pull" sliders.

## Audit follow-up #2: the stylesheet wasn't loading at all

A later report claimed almost everything was broken again — Compare mode
showed bare text with no card behind it, "Glass artifacts" did nothing
visible, and a window left in `activateOn="drag"` mode at rest looked like
its background had vanished entirely rather than just going flatter. Reading
the source didn't explain any of it (the CSS looked correct); it only showed
up once the demo was actually driven in a real browser (Playwright,
headless Chromium) instead of reasoned about from the code.

**The bug.** `demo/index.html` loaded the core stylesheet via
`<link rel="stylesheet" href="../src/core/liquid-glass.css">`. A `<link>`
`href` resolves against the *served page's URL*, not the linking file's
location on disk. Vite's demo root is `demo/` (`vite.demo.config.js`), so
that relative path resolved to `/src/core/liquid-glass.css` — a path that
doesn't exist under `root: "demo"`. Vite's dev-server SPA fallback then
silently served `index.html` back as the "stylesheet" (200 OK, wrong
content-type), so the browser loaded **zero** rules from it. Every complaint
traced back to this: no `.liquid-glass` base rule meant no background,
border, backdrop-filter, or `::before`/`::after` pseudo-elements anywhere in
the app, for any window, ever — Compare cards had nothing to render, the
artifacts layer had no `::after` box to animate, and drag-only's already-low
rest opacity had no base card underneath it to fall back to, so it read as
"no background" instead of "less blurred background." Confirmed by
enumerating `document.styleSheets` in a live page: the sheet's href resolved,
returned `text/html`, and contributed 0 CSS rules; a second styled-components
sheet only had the *body-level variant* rules (`body.glass-artifacts
.liquid-glass`, etc.) which reference `.liquid-glass` but don't define it.

**Fix.** Import the stylesheet as a JS module in `demo/src/main.jsx`
(`import "../../src/core/liquid-glass.css";`) instead of linking it from
`index.html`. A JS import resolves relative to the importing *file's* path
through Vite's module graph, not the server's URL space, so it's immune to
the root-vs-file-location mismatch — and it works identically in both `npm
run dev` and the production build. Verified after the fix by re-reading
`document.styleSheets`: the base `.liquid-glass { ... }` rule was present,
and Compare cards / artifacts / drag-only rest state all rendered correctly
in screenshots.

**Takeaway for future audits:** a `<link>`/`<script src>` path that "looks
relative to the file it's written in" is deceptive — browsers and dev
servers resolve it relative to the *served URL*, not the source file. When a
whole visual subsystem looks silently inert despite correct-looking source,
check what actually loaded in the network panel / `document.styleSheets`
before assuming the CSS logic itself is wrong.

## Audit follow-up #3: Control Panel blanketing other windows, and drag stretch made configurable

**Control Panel overlap.** The Control Panel (`z-index: 20`) and the Player /
Notifications windows (`z-index: 10`) all dock to the right edge of the
viewport. Once the CSS-load bug above was fixed and the panel actually
rendered its full ~13-row height, it visually blanketed both windows
underneath it for most of the viewport's height — previously invisible only
because the panel itself wasn't rendering a background. Repositioning any of
the three wasn't a clean fix (all four corners are already claimed by
windows). Instead, the Control Panel now starts **collapsed** to just its
header row and expands via a toggle button — so by default it never
overlaps anything, and only occupies that space while a user has
deliberately opened it.

**Drag stretch made a named, configurable choice instead of a fixed
constant.** The velocity-driven skew/scale/corner-pull squish was originally
one hardcoded strength — tuned down at one point for feeling too "rubbery,"
then a later request asked for the stronger stretch to remain *available*,
just switchable rather than baked in. `computeScale` (`dragMath.js`) now
accepts the same kind of sensitivity/max override its skew/corner-pull
siblings already did, and `DRAG_DISTORTION_PRESETS` (`src/core/
constants.js`) bundles skew + corner-pull + scale into four named
intensities: `none` (rigid, position-only drag), `subtle` (default),
`elastic` (the original pronounced rubbery squish), and `wild` (exaggerated
further). The Control Panel's "Drag stretch" selector sets all four
underlying values at once; the existing/new sliders (Drag skew, Corner pull,
Stretch scale, Stretch max) still allow hand-tuning from whatever the
selected preset starts at.

## Audit follow-up #4: the drag squish was computed correctly but never painted

Right after the `DRAG_DISTORTION_PRESETS` work above landed, a report came in
that "Drag stretch doesn't do anything." The computed CSS custom properties
were verified correct in a live browser — `--drag-skew-x`/`--drag-scale`
changed exactly as expected per preset — yet the element's actual `transform`
matrix stayed a plain translate, identical regardless of which preset was
selected.

**The bug.** `GlassWindow.js` declares two things that both touch the
`transform` property: a static rule (`transform: skewX(var(--drag-skew-x))
skewY(...) scale(var(--drag-scale))`) and an `animation` shorthand that
includes `kfWindowFloat`, a keyframe animation for the idle bobbing effect
that also sets `transform` (`translateY(...)`). CSS gives an *animated*
property to the animation, not the static declaration, for as long as that
animation is in effect — including while paused. `.is-dragging` only did
`animation-play-state: running, paused`, which suspends the animation's
timeline but does not relinquish its hold on `transform`. So during a drag,
`transform` kept showing whatever translateY value the float animation had
frozen at, and the skew/scale rule — despite being textually present and
fed correct values — never painted. Confirmed by reading the live computed
`transform` matrix in a browser: a pure translate matrix
(`matrix(1, 0, 0, 1, 0, -5.3)`) regardless of preset, instead of one
containing the expected shear/scale components.

**Fix.** `.is-dragging` now sets `animation: none`, fully detaching both
animations (not just pausing them) so `transform` falls back to the static
rule for the duration of the drag. `kfWindowEnter`'s `both`-held end frame
has long since finished by the time a window can be dragged, so dropping it
here is a no-op; `kfWindowFloat` resumes cleanly once `.is-dragging` is
removed. Verified after the fix: the computed `transform` matrix for a
"wild"-preset drag became `matrix(1.124, 0.055, 0.078, 1.12, 0, 0)` — real
shear and scale components, not just a translate.

This class of bug — a paused animation still owning a property over a static
rule — has no source-level tell that a plain code read would catch (the
static rule and the animation both look individually correct); it only
surfaces by reading the actually-computed style in a real engine.
`tests/drag-window-css.test.js` guards the fix at the source level (asserts
`.is-dragging` uses `animation: none`, not `animation-play-state`) since this
project has no full CSS-engine test environment; `tests/drag-window-dom.test.js`
separately guards that the underlying math (which was never the bug) keeps
producing distinct output per preset.

## Audit follow-up #5: Compare mode's "Flat glass" card wasn't flat

The "Flat glass" / "Liquid glass" comparison cards were reported as "barely
different." The flat card used `style={{ filter: "none" }}`, which looks
like a reasonable way to strip the refraction — except the SVG displacement
is carried through `backdrop-filter`, not `filter`. `.liquid-glass:not
(.liquid-glass--simple)` (see the "true backdrop refraction" section above)
unconditionally sets `backdrop-filter: var(--lg-filter) blur(...)
saturate(...)` on every non-`--simple` `.liquid-glass` element, including
the "flat" one — the inline `filter: none` targeted an unrelated property
and did nothing. Both cards were refracting identically.

**Fix.** A dedicated `FlatCmpItem` styled component overrides
`backdrop-filter` directly — plain `blur(var(--lg-blur)) saturate(100%)`,
with no `--lg-filter` reference — and hides the `::after` chromatic-edge
pseudo-element entirely. The "Liquid glass" card's `--lg-border-opacity`
and chromatic edge colors are also boosted past their slider-configured
resting values specifically for the comparison, so it reads as a clear
before/after rather than two similar frostings. Guarded by
`tests/compare-mode.test.js`, which reads `App.jsx`'s source directly (same
constraint as the CSS-cascade tests) to confirm the flat card overrides
`backdrop-filter` rather than the unrelated `filter` property.

## Audit follow-up #6: preset/slider desync, and a duplicated drag-scale default

A follow-up UX audit (not a bug report — a deliberate re-review of the whole
Control Panel) turned up two smaller issues in the same family as the ones
above: a UI element that lies about its own state, and two copies of the
same number that could quietly drift apart.

**Preset selects going stale.** The "Preset" (Vivid/Subtle/Vision) and "Drag
stretch" (None/Subtle/Elastic/Wild) `<select>`s only ever *write* their
associated sliders when a preset is chosen — they never read back whether
the sliders still match. Nudging a single slider afterward (e.g. Corner
pull) left the select showing the last-picked label even though the actual
configuration was no longer that preset. This is the same shape as the
cascade bug above in spirit: a value the UI *implies* is authoritative
silently stops being true. **Fix:** `matchPreset()` (`demo/src/utils/
presetMath.js`, a pure function kept separate from the JSX-bearing
`ControlPanel.jsx` so it can be unit-tested directly) compares the live
slider values against every named preset and returns the matching key or
`null`; the selects render/select a disabled "Custom" option whenever
nothing matches. See `tests/preset-sync.test.js`.

**Duplicated drag-scale defaults.** `demo/src/utils/dragMath.js` declared its
own `DRAG_SCALE_SENSITIVITY`/`DRAG_SCALE_MAX` constants (`0.0004`/`1.02`)
that happened to equal `DRAG_DISTORTION_PRESETS.subtle` in `src/core/
constants.js` — the same "kept duplicated intentionally, in sync" tradeoff
already called out in that file's own comments for `LIQUID_GLASS_LIMITS`.
Two hand-maintained copies of one number is exactly the kind of thing that
drifts silently after one is edited and the other forgotten. **Fix:**
`dragMath.js` now imports the values from `DRAG_DISTORTION_PRESETS[DRAG_DISTORTION_DEFAULT]`
directly instead of re-declaring them.

## Known limitations (by design, not fixed in this pass)

Noted during the same audit and deliberately left as-is — each is a scoping
decision for a demo page, not an overlooked bug:

- **No keyboard equivalent for repositioning windows.** Dragging is
  pointer/touch-only; there's no keyboard alternative to move a window.
  Windows are decorative demo chrome rather than essential content, and all
  interactive controls *inside* them (the seek bar, buttons, Control Panel
  inputs) are fully keyboard-operable — but this is a real gap if the demo
  were ever repurposed as a production UI pattern.
- **`NotifWindow` disappears entirely below 760px** rather than adapting to
  a mobile layout. Given it's the least essential of the four demo windows,
  hiding it was judged better than cramping the layout further alongside
  Hero/Player/Clock, which already have mobile-specific repositioning.
- **Compare mode doesn't reflect `activation: "drag"` (drag-only) mode.**
  The comparison cards use their own hardcoded `.liquid-glass`/`.liquid-glass--vivid`
  classes so the before/after contrast stays consistent regardless of what
  else is configured; wiring it to also flatten under drag-only mode would
  make an already-narrow "look at the difference" demo depend on two
  independent toggles instead of one.
