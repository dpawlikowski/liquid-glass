/** Design tokens for the liquid-glass demo. All values live here once. */

export const color = {
  ink:     "16 20 38",          // RGB triplet — used inside rgb()
  inkHex:  "#101426",
  inkDark: "#1e2a52",

  purple:  "#8b5cf6",
  pink:    "#ec4899",
  amber:   "#f59e0b",
  teal:    "#10b981",
  sky:     "#3b82f6",
  cyan:    "#06b6d4",

  white:   "255 255 255",       // RGB triplet
};

export const zIndex = {
  window:        10,
  controls:      20,
  windowFront:   100,           // active dragging window
};

export const radius = {
  sm:  "8px",
  md:  "12px",
  lg:  "20px",
  xl:  "24px",
  full: "100px",
};

export const font = {
  sans: `Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`,
};

export const timing = {
  spring: "cubic-bezier(0.34, 1.56, 0.64, 1)",
  ease:   "ease",
};
