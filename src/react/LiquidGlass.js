import React from "react";
import { injectLiquidGlassFilter } from "../core/inject-filter.js";
import { OPACITY_MIN, OPACITY_MAX } from "../core/constants.js";

// Tracks which filter IDs have already been injected so that re-renders and
// StrictMode double-invocations don't create duplicate SVG hosts.
const injectedFilterIds = new Set();

function ensureFilter(filterId) {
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
 *
 * @param {import("./LiquidGlass.d.ts").LiquidGlassProps} props
 */
export function LiquidGlass({
  children,
  className = "",
  intensity = "vivid",
  style,
  as: Element = "div",
  filterId = "liquid-glass-filter",
  refractive = true,
  opacity,
  pulseAmplitude,
  pulseDuration,
  transparency = "static",
  activateOn = "always",
  ...rest
}) {
  ensureFilter(filterId);

  const classes = [
    "liquid-glass",
    // "simple" mode omits the refraction layer and applies the filter to the
    // whole element instead — lower fidelity but useful when the background
    // image isn't available for the refraction sprite to sample.
    !refractive && "liquid-glass--simple",
    intensity   && `liquid-glass--${intensity}`,
    // Makes the glass sometimes more, sometimes less transparent instead of
    // a single fixed opacity. "static" intentionally renders no extra class.
    transparency && transparency !== "static" && `liquid-glass--${transparency}`,
    // Only reveal blur/refraction while the consumer also toggles `.is-dragging`.
    activateOn === "drag" && "liquid-glass--drag-only",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const cssVars = {
    // Point the CSS var at the correct filter ID so multiple filters on the
    // same page don't bleed into each other.
    "--lg-filter": `url("#${filterId}")`,
    ...(opacity !== undefined
      ? { "--lg-opacity": Math.min(OPACITY_MAX, Math.max(OPACITY_MIN, opacity)) }
      : null),
    ...(pulseAmplitude !== undefined ? { "--lg-pulse-amplitude": pulseAmplitude } : null),
    ...(pulseDuration  !== undefined ? { "--lg-pulse-duration":  pulseDuration }  : null),
    ...style,
  };

  return React.createElement(
    Element,
    { className: classes, style: cssVars, ...rest },
    // The refraction span carries the displacement filter.  It sits behind the
    // content layer (z-index -2) and re-renders the scene background through the
    // SVG noise, creating the lens-distortion illusion.
    refractive
      ? React.createElement("span", { className: "liquid-glass__refraction", "aria-hidden": "true" })
      : null,
    React.createElement("span", { className: "liquid-glass__content" }, children)
  );
}
