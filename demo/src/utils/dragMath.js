/**
 * Pure drag-distortion math — shared between the useDrag hook and tests.
 * No DOM, no React, no side-effects.
 */

/** How strongly pointer velocity maps to element skew (degrees per pixel). */
export const DRAG_SKEW_STRENGTH = 0.28;

/** Maximum skew on the horizontal axis (degrees). */
export const DRAG_SKEW_MAX_X = 7;

/**
 * Vertical skew is damped relative to horizontal: it looks more natural for
 * a window to trail on the dominant drag axis.
 */
export const DRAG_SKEW_DAMPING_Y  = 0.6;
export const DRAG_SKEW_MAX_Y      = DRAG_SKEW_MAX_X * 0.7;

/** Scale sensitivity per pixel of combined velocity. */
export const DRAG_SCALE_SENSITIVITY = 0.0008;
export const DRAG_SCALE_MAX         = 1.04;

/** Minimum distance from the viewport edge a window may be dragged (px). */
export const DRAG_BOUNDARY_MARGIN = 12;

export function clamp(value, min, max) {
  return Math.max(min, Math.min(value, max));
}

/** Returns the horizontal skew angle in degrees for a given pointer velocity. */
export function computeSkewX(vx) {
  return clamp(vx * DRAG_SKEW_STRENGTH, -DRAG_SKEW_MAX_X, DRAG_SKEW_MAX_X);
}

/** Returns the vertical skew angle in degrees for a given pointer velocity. */
export function computeSkewY(vy) {
  return clamp(vy * DRAG_SKEW_STRENGTH * DRAG_SKEW_DAMPING_Y, -DRAG_SKEW_MAX_Y, DRAG_SKEW_MAX_Y);
}

/** Returns the scale factor (≥1) for a given combined pointer velocity. */
export function computeScale(vx, vy) {
  return clamp(1 + Math.abs(vx + vy) * DRAG_SCALE_SENSITIVITY, 1, DRAG_SCALE_MAX);
}

/**
 * Clamps the next window position so it stays inside the viewport.
 * @param {number} left   Candidate left position (px)
 * @param {number} top    Candidate top position (px)
 * @param {number} elW    Element width (px)
 * @param {number} elH    Element height (px)
 * @param {number} [vpW]  Viewport width — defaults to window.innerWidth
 * @param {number} [vpH]  Viewport height — defaults to window.innerHeight
 */
export function clampPosition(left, top, elW, elH, vpW, vpH) {
  const viewW = vpW ?? (typeof window !== "undefined" ? window.innerWidth  : 1280);
  const viewH = vpH ?? (typeof window !== "undefined" ? window.innerHeight : 900);
  return {
    left: clamp(left, DRAG_BOUNDARY_MARGIN, viewW - elW - DRAG_BOUNDARY_MARGIN),
    top:  clamp(top,  DRAG_BOUNDARY_MARGIN, viewH - elH - DRAG_BOUNDARY_MARGIN),
  };
}
