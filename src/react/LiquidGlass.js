import React from "react";
import { injectLiquidGlassFilter } from "../core/inject-filter.js";

const _injected = new Set();

export function LiquidGlass({
  children,
  className = "",
  intensity = "vivid",
  style,
  as: Element = "div",
  filterId = "liquid-glass-filter",
  refractive = true,
  ...props
}) {
  if (typeof document !== "undefined" && !_injected.has(filterId)) {
    injectLiquidGlassFilter({ id: filterId });
    _injected.add(filterId);
  }

  const modeClass = refractive ? "" : " liquid-glass--simple";
  const presetClass = intensity ? ` liquid-glass--${intensity}` : "";
  const classes = `liquid-glass${modeClass}${presetClass}${className ? ` ${className}` : ""}`;
  const cssVars = {
    "--lg-filter": `url("#${filterId}")`,
    ...style
  };

  return React.createElement(
    Element,
    { className: classes, style: cssVars, ...props },
    refractive ? React.createElement("span", { className: "liquid-glass__refraction", "aria-hidden": "true" }) : null,
    React.createElement("span", { className: "liquid-glass__content" }, children)
  );
}
