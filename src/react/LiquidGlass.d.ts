import type { CSSProperties, ElementType, HTMLAttributes, ReactElement, ReactNode } from "react";

/**
 * Visual intensity preset that controls blur, saturation, and opacity together.
 * Custom string values are forwarded as `liquid-glass--{value}` class names,
 * allowing projects to define their own presets in CSS.
 */
export type LiquidGlassIntensity = "subtle" | "vivid" | "vision" | (string & {});

export interface LiquidGlassProps extends HTMLAttributes<HTMLElement> {
  /**
   * The HTML element (or custom component) to render.
   * Accepts any valid React element type — `"section"`, `"article"`, a
   * styled-component, etc.  Defaults to `"div"`.
   */
  as?: ElementType;

  children?: ReactNode;

  /**
   * Additional CSS class names merged alongside the built-in glass classes.
   * Use this to position or size the element without fighting specificity.
   */
  className?: string;

  /**
   * CSS custom properties and other inline styles applied to the root element.
   * The `--lg-filter` variable is written here automatically; any `--lg-*`
   * variable you include will override the preset's defaults.
   */
  style?: CSSProperties;

  /**
   * The `id` of the SVG filter injected by `injectLiquidGlassFilter`.
   * Override when you manage multiple filters on the same page.
   * @default "liquid-glass-filter"
   */
  filterId?: string;

  /**
   * Visual intensity preset.  Maps to the CSS modifier `liquid-glass--{value}`.
   * - `"subtle"` — lighter backdrop, less saturation (ideal for overlays)
   * - `"vivid"`  — stronger refraction and colour boost (default look)
   * - `"vision"` — maximum blur, large radius (Apple visionOS-style)
   * @default "vivid"
   */
  intensity?: LiquidGlassIntensity;

  /**
   * When `true` (default), renders a `<span class="liquid-glass__refraction">`
   * that carries the SVG displacement filter, producing the characteristic lens
   * distortion.  Set to `false` for a simpler frosted-glass appearance with no
   * distortion.
   * @default true
   */
  refractive?: boolean;

  /**
   * Overrides the tint fill opacity (`--lg-opacity`) directly, independent of
   * `intensity`. Clamped to `OPACITY_MIN`–`OPACITY_MAX` (`0.04`–`1`) —
   * below that range the glass becomes indistinguishable from plain blur,
   * above it content behind becomes illegible.
   */
  opacity?: number;

  /**
   * Controls whether — and how much — the glass's transparency varies over
   * time instead of staying fixed.
   * - `"static"`       — fixed opacity (default)
   * - `"pulse-subtle"` — small, slow oscillation
   * - `"pulse-vivid"`  — larger, faster oscillation
   * @default "static"
   */
  transparency?: "static" | "pulse-subtle" | "pulse-vivid" | (string & {});

  /**
   * Overrides how far (in `--lg-opacity` units) the `pulse-*` transparency
   * variants swing from the resting opacity. Only has an effect when
   * `transparency` is `"pulse-subtle"` or `"pulse-vivid"`.
   * @default PULSE_AMPLITUDE_DEFAULT (per-variant in CSS otherwise)
   */
  pulseAmplitude?: number;

  /**
   * Overrides the period of the `pulse-*` opacity oscillation, e.g. `"4s"`.
   * Only has an effect when `transparency` is `"pulse-subtle"` or
   * `"pulse-vivid"`.
   * @default PULSE_DURATION_DEFAULT (per-variant in CSS otherwise)
   */
  pulseDuration?: string;

  /**
   * When `"drag"`, the blur/refraction/tint effect only renders while the
   * element also carries the `.is-dragging` class (set by your own drag
   * handler); at rest the element collapses to a flat, near-invisible
   * surface. `"always"` (default) keeps the effect on permanently.
   * @default "always"
   */
  activateOn?: "always" | "drag";
}

/**
 * A React component that wraps any element in the liquid-glass visual effect.
 *
 * @example
 * ```tsx
 * import { LiquidGlass } from "liquid-glass/react";
 *
 * function Card() {
 *   return (
 *     <LiquidGlass intensity="vivid" style={{ padding: "2rem", borderRadius: 24 }}>
 *       <h2>Hello glass</h2>
 *     </LiquidGlass>
 *   );
 * }
 * ```
 */
export function LiquidGlass(props: LiquidGlassProps): ReactElement;
