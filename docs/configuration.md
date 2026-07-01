# Configuration reference

Every visual and behavioral knob in `liquid-glass` is exposed either as a CSS
custom property (works with CSS-only usage), a `LiquidGlass` React prop, or a
named export from `src/index.js`. This page is the single place that lists
all of them together.

## CSS custom properties

Set these on `:root` for a page-wide default, or on an individual
`.liquid-glass` element to override just that instance. All of them are
declared with safe defaults on `:root` in `src/core/liquid-glass.css` — you
only need to set the ones you want to change.

| Property | Default | Effect |
|---|---|---|
| `--lg-blur` | `8px` | Backdrop blur radius |
| `--lg-saturate` | `180%` | Backdrop saturation boost |
| `--lg-opacity` | `0.58` | Tint fill opacity — how "milky" the glass looks. Clamp range: `OPACITY_MIN`–`OPACITY_MAX` (`0.04`–`1`) — widened from the original `0.12`–`0.85` so both a barely-there glass and a fully opaque card are reachable |
| `--lg-radius` | `24px` | Corner radius |
| `--lg-border-opacity` | `0.45` | Outer border alpha |
| `--lg-tint` | `255 255 255` | RGB triplet (no alpha) for the white/coloured tint |
| `--lg-shadow` | `0 22px 70px rgb(0 0 0 / 0.24)` | Drop shadow shorthand |
| `--lg-edge-red` / `--lg-edge-cyan` | see CSS | Chromatic fringe colours |
| `--lg-filter` | `url("#liquid-glass-filter")` | Reference to the injected SVG filter — set automatically by `injectLiquidGlassFilter`/the React wrapper |
| `--lg-scene-background` | — | Background image painted behind the refraction sprite (sprite-fallback mode only — see `docs/browser-support.md`) |
| `--lg-pulse-amplitude` | per-variant | How far `--lg-opacity` swings under `.liquid-glass--pulse-*` |
| `--lg-pulse-duration` | per-variant | Period of the opacity pulse animation |
| `--drag-skew-strength` | `0.16` | Degrees of skew per px/frame of drag velocity |
| `--drag-corner-pull-strength` | `0.18` | Strength of the asymmetric corner-radius pull while dragging |
| `--drag-scale-sensitivity` | `0.0004` | How much combined pointer velocity inflates the drag-time scale factor |
| `--drag-scale-max` | `1.02` | Upper clamp on the drag-time scale factor (`1` = no stretch) |
| `--drag-return-easing` / `--drag-return-duration` | `DRAG_RETURN_PRESETS.bouncy` | Transition curve/time used when a window snaps back after a drag ends |

The four `--drag-*` strength variables above are what the demo's "Drag
stretch" preset (`DRAG_DISTORTION_PRESETS` — `none`/`subtle`/`elastic`/`wild`)
sets all at once; the "Drag skew"/"Corner pull"/"Stretch scale"/"Stretch max"
sliders write to the same variables individually for hand-tuning afterward.
`"none"` zeroes all four so a drag never skews, pulls corners, or scales —
useful for consumers who want purely a position-follows-pointer drag with no
"liquid" stretch at all.

Presets (`.liquid-glass--subtle`/`--vivid`/`--vision`) are **shape-only**
variants — they set `--lg-radius`, `--lg-border-opacity` and `--lg-shadow`,
never the optical properties above, so the optical CSS vars always win
regardless of which preset class is applied.

## React props (`LiquidGlass`)

| Prop | Type | Default | Notes |
|---|---|---|---|
| `intensity` | `"subtle" \| "vivid" \| "vision" \| string` | `"vivid"` | Maps to `liquid-glass--{value}` |
| `refractive` | `boolean` | `true` | `false` renders flat (no displacement sprite) |
| `opacity` | `number` | — | Sets `--lg-opacity`, clamped to `OPACITY_MIN`–`OPACITY_MAX` |
| `pulseAmplitude` | `number` | — | Sets `--lg-pulse-amplitude`; only visible with `transparency="pulse-*"` |
| `pulseDuration` | `string` | — | Sets `--lg-pulse-duration`, e.g. `"4s"` |
| `transparency` | `"static" \| "pulse-subtle" \| "pulse-vivid"` | `"static"` | Opacity oscillation |
| `activateOn` | `"always" \| "drag"` | `"always"` | `"drag"` collapses the glass to flat until the consumer adds `.is-dragging` |
| `filterId` | `string` | `"liquid-glass-filter"` | Lets multiple independent filters coexist on one page |

## JS exports (`src/index.js`)

`filterDefaults`, `SCALE_MIN`/`SCALE_MAX`, `OPACITY_MIN`/`OPACITY_MAX`,
`PULSE_DURATION_DEFAULT`/`PULSE_AMPLITUDE_DEFAULT`, `DRAG_ONLY_TRANSITION`,
`DRAG_REFRACTION_BOOST`, `DRAG_RETURN_PRESETS`, `DRAG_RETURN_DEFAULT`,
`LIQUID_GLASS_LIMITS`, `PRESETS`, `PRESET_DEFAULT`,
`DRAG_DISTORTION_PRESETS`, `DRAG_DISTORTION_DEFAULT` — re-exported from
`src/core/constants.js` so consumers can reference the same values the
library uses internally instead of duplicating magic numbers.

- **`LIQUID_GLASS_LIMITS`** — `{ min, max, step, default }` for every
  user-tunable range: `blur`, `refraction`, `saturate`, `opacity`,
  `dragSkew`, `dragCornerPull`, `dragScaleSensitivity`, `dragScaleMax`. Build
  a settings UI (a slider, a native `<input type="range">`, whatever) by
  spreading `LIQUID_GLASS_LIMITS.blur` etc. straight into it instead of
  picking your own numbers — this is what the demo's Control Panel does.
- **`PRESETS`** / **`PRESET_DEFAULT`** — named `{ blur, refraction, saturate,
  opacity }` combinations (`vivid`, `subtle`, `vision`). Selecting one should
  drive all four values at once, not just relabel the UI.
- **`DRAG_DISTORTION_PRESETS`** / **`DRAG_DISTORTION_DEFAULT`** — named
  `{ skew, cornerPull, scaleSensitivity, scaleMax }` combinations (`none`,
  `subtle`, `elastic`, `wild`) for the drag-time "liquid" stretch. `"none"`
  disables it outright (rigid drag, position only); `"elastic"` is the
  original, more pronounced "rubbery" squish; `"wild"` exaggerates further.

`injectLiquidGlassFilter`, `updateLiquidGlassFilter`, `setLiquidGlassMotion`
control the SVG filter directly; see their JSDoc in
`src/core/inject-filter.js` for the full option set
(`baseFrequency`, `numOctaves`, `scale`, `seed`, `animate`, `duration`).

## Demo-only knobs (`dragMath.js`)

The drag-distortion math (`computeSkewX`/`computeSkewY`/`computeCornerPull`/
`computeScale`) accepts an optional strength override as its last
argument(s), which the demo Control Panel exposes as the "Drag stretch"
preset selector plus four fine-tune sliders ("Drag skew", "Corner pull",
"Stretch scale", "Stretch max") via the `--drag-skew-strength`/
`--drag-corner-pull-strength`/`--drag-scale-sensitivity`/`--drag-scale-max`
CSS vars read by `useDrag.js`. `computeDragOrigin` derives the skew's pivot
point from where the pointer grabbed the element, so the squish is always
centered on the grab point instead of the element's geometric center.

## Demo UI notes

The Control Panel starts **collapsed** (just the header + window toggles) —
expanded, its slider list is tall enough to sit on top of the Player and
Notifications windows that also dock to the right edge of the viewport, so
it only takes up that space while a user has deliberately opened it. Click
the chevron button next to the window toggles to expand/collapse.

The "Preset" and "Drag stretch" selects reflect the *actual* live slider
values rather than just the last-picked label: `matchPreset()`
(`demo/src/utils/presetMath.js`) compares the current values against every
named preset, and the select shows a disabled "Custom" option whenever
hand-tuning a slider has moved the configuration away from any named preset.
See `docs/transparency-and-activation.md` ("Audit follow-up #6").

`Range` and `Select` controls in the Control Panel render a visible
`:focus-visible` outline, matching the seek bar's existing focus treatment,
so keyboard users can see which control is focused.
