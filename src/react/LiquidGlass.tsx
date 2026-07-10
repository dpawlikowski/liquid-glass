import React, {
  type CSSProperties,
  type ElementType,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
} from "react";
import { injectLiquidGlassFilter } from "../core/inject-filter.js";
import { OPACITY_MIN, OPACITY_MAX, DEFAULT_FILTER_ID } from "../core/constants.js";

/**
 * Visual intensity preset that controls blur, saturation, and opacity together.
 * Custom string values are forwarded as `liquid-glass--{value}` class names,
 * allowing projects to define their own presets in CSS.
 */
// eslint-disable-next-line @typescript-eslint/ban-types
export type LiquidGlassIntensity = "subtle" | "vivid" | "vision" | (string & {});

export interface LiquidGlassProps extends HTMLAttributes<HTMLElement> {
  /** The HTML element (or custom component) to render. @default "div" */
  as?: ElementType;
  children?: ReactNode;
  /** Additional CSS class names merged alongside the built-in glass classes. */
  className?: string;
  /** Inline styles / CSS custom properties applied to the root. `--lg-filter` is written automatically. */
  style?: CSSProperties;
  /** The `id` of the SVG filter injected by `injectLiquidGlassFilter`. @default "liquid-glass-filter" */
  filterId?: string;
  /** Visual intensity preset, mapped to the CSS modifier `liquid-glass--{value}`. @default "vivid" */
  intensity?: LiquidGlassIntensity;
  /** Render the refraction layer that carries the SVG displacement filter. @default true */
  refractive?: boolean;
  /** Overrides the tint fill opacity (`--lg-opacity`), clamped to `OPACITY_MIN`–`OPACITY_MAX`. */
  opacity?: number;
  /** Whether/how the glass transparency varies over time. @default "static" */
  // eslint-disable-next-line @typescript-eslint/ban-types
  transparency?: "static" | "pulse-subtle" | "pulse-vivid" | (string & {});
  /** Overrides how far the `pulse-*` variants swing from the resting opacity. */
  pulseAmplitude?: number;
  /** Overrides the period of the `pulse-*` opacity oscillation, e.g. `"4s"`. */
  pulseDuration?: string;
  /** `"drag"` renders the effect only while `.is-dragging` is present; `"always"` keeps it on. @default "always" */
  activateOn?: "always" | "drag";
}

// Tracks which filter IDs have already been injected so that re-renders and
// StrictMode double-invocations don't create duplicate SVG hosts.
const injectedFilterIds = new Set<string>();

function ensureFilter(filterId: string): void {
  // Guard for SSR / test environments where `document` is absent.
  if (typeof document === "undefined") return;
  if (injectedFilterIds.has(filterId)) return;
  injectLiquidGlassFilter({ id: filterId });
  injectedFilterIds.add(filterId);
}

/**
 * Wraps any element in the liquid-glass visual effect.
 *
 * The SVG filter is injected once per unique `filterId`.  Subsequent renders
 * are pure — no DOM side-effects happen after the first mount.
 */
export function LiquidGlass({
  children,
  className = "",
  intensity = "vivid",
  style,
  as: Element = "div",
  filterId = DEFAULT_FILTER_ID,
  refractive = true,
  opacity,
  pulseAmplitude,
  pulseDuration,
  transparency = "static",
  activateOn = "always",
  ...rest
}: LiquidGlassProps): ReactElement {
  ensureFilter(filterId);

  const classes = [
    "liquid-glass",
    // "simple" mode omits the refraction layer and applies the filter to the
    // whole element instead — lower fidelity but useful when the background
    // image isn't available for the refraction sprite to sample.
    !refractive && "liquid-glass--simple",
    intensity && `liquid-glass--${intensity}`,
    // Makes the glass sometimes more, sometimes less transparent instead of
    // a single fixed opacity. "static" intentionally renders no extra class.
    transparency && transparency !== "static" && `liquid-glass--${transparency}`,
    // Only reveal blur/refraction while the consumer also toggles `.is-dragging`.
    activateOn === "drag" && "liquid-glass--drag-only",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const cssVars: CSSProperties = {
    // Point the CSS var at the correct filter ID so multiple filters on the
    // same page don't bleed into each other.
    "--lg-filter": `url("#${filterId}")`,
    ...(opacity !== undefined
      ? { "--lg-opacity": Math.min(OPACITY_MAX, Math.max(OPACITY_MIN, opacity)) }
      : null),
    ...(pulseAmplitude !== undefined ? { "--lg-pulse-amplitude": pulseAmplitude } : null),
    ...(pulseDuration !== undefined ? { "--lg-pulse-duration": pulseDuration } : null),
    ...style,
  } as CSSProperties;

  return React.createElement(
    Element,
    { className: classes, style: cssVars, ...rest },
    // The refraction span carries the displacement filter.  It sits behind the
    // content layer (z-index -2) and re-renders the scene background through the
    // SVG noise, creating the lens-distortion illusion.
    refractive
      ? React.createElement("span", { className: "liquid-glass__refraction", "aria-hidden": "true" })
      : null,
    React.createElement("span", { className: "liquid-glass__content" }, children),
  );
}
