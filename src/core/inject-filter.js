const SVG_NS = "http://www.w3.org/2000/svg";

const DEFAULTS = {
  id: "liquid-glass-filter",
  baseFrequency: 0.008,
  numOctaves: 2,
  scale: 18,
  seed: 7,
  animate: true,
  duration: "7s"
};

function clampDisplacementScale(scale) {
  return Math.max(0, Math.min(Number(scale), 25));
}

function getTurbulenceAnimation(turbulence) {
  return turbulence?.querySelector("animate") ?? null;
}

function createTurbulenceAnimation({ baseFrequency, duration }) {
  const animate = document.createElementNS(SVG_NS, "animate");
  const from = Number(baseFrequency);
  const to = from * 1.65;

  animate.setAttribute("attributeName", "baseFrequency");
  animate.setAttribute("dur", duration);
  animate.setAttribute("values", `${from};${to};${from}`);
  animate.setAttribute("repeatCount", "indefinite");

  return animate;
}

export function injectLiquidGlassFilter(options = {}) {
  const config = { ...DEFAULTS, ...options };
  const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const existing = document.getElementById(config.id);

  if (existing) {
    updateLiquidGlassFilter(config.id, config);
    return existing;
  }

  const host = document.createElementNS(SVG_NS, "svg");
  host.setAttribute("aria-hidden", "true");
  host.setAttribute("focusable", "false");
  host.setAttribute("width", "0");
  host.setAttribute("height", "0");
  host.classList.add("liquid-glass-filter-root");

  const filter = document.createElementNS(SVG_NS, "filter");
  filter.setAttribute("id", config.id);
  filter.setAttribute("x", "-20%");
  filter.setAttribute("y", "-20%");
  filter.setAttribute("width", "140%");
  filter.setAttribute("height", "140%");
  filter.setAttribute("color-interpolation-filters", "sRGB");

  const turbulence = document.createElementNS(SVG_NS, "feTurbulence");
  turbulence.setAttribute("type", "fractalNoise");
  turbulence.setAttribute("baseFrequency", String(config.baseFrequency));
  turbulence.setAttribute("numOctaves", String(config.numOctaves));
  turbulence.setAttribute("seed", String(config.seed));
  turbulence.setAttribute("result", "noise");

  if (config.animate && !reduceMotion) {
    turbulence.append(createTurbulenceAnimation(config));
  }

  const displacement = document.createElementNS(SVG_NS, "feDisplacementMap");
  displacement.setAttribute("in", "SourceGraphic");
  displacement.setAttribute("in2", "noise");
  displacement.setAttribute("scale", String(clampDisplacementScale(config.scale)));
  displacement.setAttribute("xChannelSelector", "R");
  displacement.setAttribute("yChannelSelector", "G");

  filter.append(turbulence, displacement);
  host.append(filter);
  document.body.prepend(host);

  return filter;
}

export function updateLiquidGlassFilter(id = DEFAULTS.id, options = {}) {
  const filter = document.getElementById(id);

  if (!filter) {
    return null;
  }

  const turbulence = filter.querySelector("feTurbulence");
  const displacement = filter.querySelector("feDisplacementMap");

  if (turbulence && options.baseFrequency !== undefined) {
    turbulence.setAttribute("baseFrequency", String(options.baseFrequency));
  }

  if (displacement && options.scale !== undefined) {
    displacement.setAttribute("scale", String(clampDisplacementScale(options.scale)));
  }

  if (turbulence && options.animate !== undefined) {
    setLiquidGlassMotion(id, Boolean(options.animate), options);
  }

  if (turbulence && options.duration !== undefined) {
    getTurbulenceAnimation(turbulence)?.setAttribute("dur", String(options.duration));
  }

  return filter;
}

export function setLiquidGlassMotion(id = DEFAULTS.id, enabled = true, options = {}) {
  const filter = document.getElementById(id);
  const turbulence = filter?.querySelector("feTurbulence");

  if (!turbulence) {
    return null;
  }

  const existing = getTurbulenceAnimation(turbulence);

  if (!enabled) {
    existing?.remove();
    turbulence.setAttribute("baseFrequency", String(options.baseFrequency ?? DEFAULTS.baseFrequency));
    return filter;
  }

  if (!existing) {
    turbulence.append(createTurbulenceAnimation({ ...DEFAULTS, ...options }));
  }

  return filter;
}
