/**
 * Pure drag-distortion math — shared between the useDrag hook and tests.
 * No DOM, no React, no side-effects.
 */
import { DRAG_DISTORTION_PRESETS, DRAG_DISTORTION_DEFAULT } from "../../../src/core/constants.js";

/**
 * How strongly pointer velocity maps to element skew (degrees per pixel).
 * Lowered from 0.28 — combined with DRAG_SCALE_MAX this was reading as an
 * overly "rubbery"/elastic stretch rather than a subtle liquid squish.
 */
export const DRAG_SKEW_STRENGTH = 0.16;

/** Maximum skew on the horizontal axis (degrees). */
export const DRAG_SKEW_MAX_X = 4;

/**
 * Vertical skew is damped relative to horizontal: it looks more natural for
 * a window to trail on the dominant drag axis.
 */
export const DRAG_SKEW_DAMPING_Y  = 0.6;
export const DRAG_SKEW_MAX_Y      = DRAG_SKEW_MAX_X * 0.7;

/**
 * Scale sensitivity per pixel of combined velocity. Sourced from
 * DRAG_DISTORTION_PRESETS[DRAG_DISTORTION_DEFAULT] in src/core/constants.js
 * instead of a second hardcoded number here — two independent "subtle"
 * defaults previously existed and could silently drift out of sync.
 */
export const DRAG_SCALE_SENSITIVITY = DRAG_DISTORTION_PRESETS[DRAG_DISTORTION_DEFAULT].scaleSensitivity;
export const DRAG_SCALE_MAX         = DRAG_DISTORTION_PRESETS[DRAG_DISTORTION_DEFAULT].scaleMax;

/** Minimum distance from the viewport edge a window may be dragged (px). */
export const DRAG_BOUNDARY_MARGIN = 12;

/** How strongly pointer velocity biases the leading/trailing corner radius (px per px of velocity). */
export const DRAG_CORNER_PULL_STRENGTH = 0.18;

/** Maximum corner-radius bias in either direction (px). */
export const DRAG_CORNER_PULL_MAX = 10;

export function clamp(value, min, max) {
  return Math.max(min, Math.min(value, max));
}

/**
 * Returns the horizontal skew angle in degrees for a given pointer velocity.
 * @param {number} vx
 * @param {number} [strength] Overrides DRAG_SKEW_STRENGTH — lets callers
 *   (e.g. the demo's Skew strength slider) tune sensitivity without
 *   duplicating the clamp/scale logic.
 */
export function computeSkewX(vx, strength = DRAG_SKEW_STRENGTH) {
  return clamp(vx * strength, -DRAG_SKEW_MAX_X, DRAG_SKEW_MAX_X);
}

/**
 * Returns the vertical skew angle in degrees for a given pointer velocity.
 * @param {number} vy
 * @param {number} [strength] Overrides DRAG_SKEW_STRENGTH — see computeSkewX.
 */
export function computeSkewY(vy, strength = DRAG_SKEW_STRENGTH) {
  return clamp(vy * strength * DRAG_SKEW_DAMPING_Y, -DRAG_SKEW_MAX_Y, DRAG_SKEW_MAX_Y);
}

/**
 * Returns the scale factor (≥1) for a given combined pointer velocity.
 * @param {number} vx
 * @param {number} vy
 * @param {number} [sensitivity] Overrides DRAG_SCALE_SENSITIVITY — lets
 *   callers (e.g. the demo's "Drag stretch" preset) pick a stronger or
 *   weaker squish without duplicating the clamp logic.
 * @param {number} [max] Overrides DRAG_SCALE_MAX.
 */
export function computeScale(vx, vy, sensitivity = DRAG_SCALE_SENSITIVITY, max = DRAG_SCALE_MAX) {
  return clamp(1 + Math.abs(vx + vy) * sensitivity, 1, max);
}

/**
 * Returns a small asymmetric border-radius bias driven by combined pointer
 * velocity, on top of the uniform skew/scale squish: the leading edge
 * (direction of travel) tightens slightly while the trailing edge loosens,
 * giving the window a subtly "pulled" liquid silhouette instead of a
 * perfectly rigid rectangle while dragging.
 *
 * @param {number} vx Horizontal pointer velocity (px since last sample)
 * @param {number} vy Vertical pointer velocity (px since last sample)
 * @param {number} [strength] Overrides DRAG_CORNER_PULL_STRENGTH.
 * @returns {{ lead: number, trail: number }} Radius deltas in px — `lead` is
 *   negative-leaning (tighter), `trail` positive-leaning (looser).
 */
export function computeCornerPull(vx, vy, strength = DRAG_CORNER_PULL_STRENGTH) {
  const speed = Math.sqrt(vx * vx + vy * vy) * strength;
  const pull  = clamp(speed, 0, DRAG_CORNER_PULL_MAX);
  return { lead: -pull, trail: pull * 0.6 };
}

/**
 * Converts a pointerdown's position within an element's bounding rect into a
 * transform-origin percentage pair. Grabbing a corner and skewing around the
 * element's center (the CSS default transform-origin) swings the opposite
 * corner the most, which reads as the window turning into a trapezoid.
 * Pivoting the skew around the actual grab point keeps the squish localized
 * to where the pointer is, which looks like the glass is being pulled rather
 * than warped.
 *
 * @param {number} clientX
 * @param {number} clientY
 * @param {{ left: number, top: number, width: number, height: number }} rect
 * @returns {{ x: number, y: number }} Percentages (0–100), clamped.
 */
export function computeDragOrigin(clientX, clientY, rect) {
  const x = rect.width  ? ((clientX - rect.left) / rect.width)  * 100 : 50;
  const y = rect.height ? ((clientY - rect.top)  / rect.height) * 100 : 50;
  return { x: clamp(x, 0, 100), y: clamp(y, 0, 100) };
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
