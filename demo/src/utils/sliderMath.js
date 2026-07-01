/**
 * Pure seek-bar math — shared between the MediaPlayer seek bar and tests.
 * No DOM, no React, no side-effects.
 */

/** Keyboard step size in percent for ArrowLeft/ArrowRight. */
export const SLIDER_KEYBOARD_STEP = 1;

function clamp(value, min, max) {
  return Math.max(min, Math.min(value, max));
}

/**
 * Converts a pointer's clientX position over a track's bounding rect into a
 * percentage (0–100), clamped to the track bounds. Used on both pointerdown
 * and pointermove so dragging the thumb tracks the pointer continuously
 * instead of only reacting to a single click.
 *
 * @param {number} clientX
 * @param {{ left: number, width: number }} rect
 * @returns {number}
 */
export function pctFromClientX(clientX, rect) {
  if (!rect.width) return 0;
  return clamp(((clientX - rect.left) / rect.width) * 100, 0, 100);
}

/**
 * Applies a keyboard step delta to the current percentage, clamped to 0–100.
 *
 * @param {number} pct Current value (0–100)
 * @param {number} delta Signed step count (e.g. -1 for ArrowLeft)
 * @param {number} [step] Percent per step
 * @returns {number}
 */
export function stepValue(pct, delta, step = SLIDER_KEYBOARD_STEP) {
  return clamp(pct + delta * step, 0, 100);
}

/**
 * Maps a keyboard event key to a percentage update, or `null` if the key
 * isn't handled by the slider.
 *
 * @param {string} key
 * @param {number} pct Current value (0–100)
 * @returns {number | null}
 */
export function pctFromKey(key, pct) {
  switch (key) {
    case "ArrowLeft":
    case "ArrowDown":
      return stepValue(pct, -1);
    case "ArrowRight":
    case "ArrowUp":
      return stepValue(pct, 1);
    case "Home":
      return 0;
    case "End":
      return 100;
    default:
      return null;
  }
}
