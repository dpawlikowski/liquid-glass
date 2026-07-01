import { useCallback, useRef } from "react";
import {
  computeSkewX,
  computeSkewY,
  computeScale,
  computeCornerPull,
  computeDragOrigin,
  clampPosition,
  DRAG_SKEW_STRENGTH,
  DRAG_CORNER_PULL_STRENGTH,
  DRAG_SCALE_SENSITIVITY,
  DRAG_SCALE_MAX,
} from "../utils/dragMath.js";
import { updateLiquidGlassFilter, filterDefaults } from "../../../src/index.js";
import { DRAG_REFRACTION_BOOST } from "../../../src/core/constants.js";

// Reads a numeric --drag-* tuning var from :root, falling back to the
// dragMath constant when the demo's control panel hasn't set one (or the
// value fails to parse). Read fresh on every pointerdown rather than once at
// import time so the Control Panel's skew/corner-pull sliders take effect on
// the very next drag, not just the next page load.
function readTuningVar(name, fallback) {
  if (typeof document === "undefined") return fallback;
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const value = Number(raw);
  return Number.isFinite(value) && raw !== "" ? value : fallback;
}

/**
 * Returns event handlers that manage drag + velocity-based squish distortion.
 *
 * The caller owns `left`/`top` state and passes a ref to the DOM element so
 * CSS custom properties can be written directly — avoiding unnecessary React
 * re-renders during rapid `pointermove` events.
 *
 * @param {{ onMove: (left: number, top: number) => void, onBringToFront?: () => void, elRef: React.RefObject<HTMLElement> }} params
 */
export function useDrag({ onMove, onBringToFront, elRef }) {
  const state = useRef({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    originLeft: 0,
    originTop: 0,
    prevX: 0,
    prevY: 0,
    baseRefraction: null,
    skewStrength: DRAG_SKEW_STRENGTH,
    cornerPullStrength: DRAG_CORNER_PULL_STRENGTH,
    scaleSensitivity: DRAG_SCALE_SENSITIVITY,
    scaleMax: DRAG_SCALE_MAX,
  });

  // Reads the live displacement scale straight off the SVG filter so the
  // boost/restore round-trip always matches whatever the user has configured
  // (e.g. via the demo's Refraction slider), instead of a hardcoded default.
  const readCurrentRefraction = useCallback(() => {
    const displacement = document
      .getElementById(filterDefaults.id)
      ?.querySelector("feDisplacementMap");
    const value = displacement ? Number(displacement.getAttribute("scale")) : NaN;
    return Number.isFinite(value) ? value : filterDefaults.scale;
  }, []);

  const onPointerDown = useCallback((e) => {
    if (e.target.closest("button, input, select, a")) return;
    e.preventDefault();

    const el = elRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const s = state.current;
    s.active      = true;
    s.pointerId   = e.pointerId;
    s.startX      = e.clientX;
    s.startY      = e.clientY;
    s.originLeft  = rect.left;
    s.originTop   = rect.top;
    s.prevX       = e.clientX;
    s.prevY       = e.clientY;
    s.skewStrength       = readTuningVar("--drag-skew-strength", DRAG_SKEW_STRENGTH);
    s.cornerPullStrength = readTuningVar("--drag-corner-pull-strength", DRAG_CORNER_PULL_STRENGTH);
    s.scaleSensitivity   = readTuningVar("--drag-scale-sensitivity", DRAG_SCALE_SENSITIVITY);
    s.scaleMax           = readTuningVar("--drag-scale-max", DRAG_SCALE_MAX);

    // Pivot the skew/scale transform around the actual grab point instead of
    // the element's center — grabbing a corner and skewing around the center
    // swings the opposite corner the most, which reads as the window
    // collapsing into a trapezoid instead of being pulled from where it was
    // grabbed.
    const origin = computeDragOrigin(e.clientX, e.clientY, rect);
    el.style.setProperty("--drag-origin-x", `${origin.x}%`);
    el.style.setProperty("--drag-origin-y", `${origin.y}%`);

    el.setPointerCapture(e.pointerId);
    el.classList.add("is-dragging");
    onBringToFront?.();

    // Safety net against a dropped pointerup/pointercancel (e.g. devtools
    // interrupting the pointer session, or an OS-level gesture stealing
    // capture) — without this, a missed release event leaves the window
    // permanently mid-distortion since nothing else calls endDrag.
    clearTimeout(s.staleDragTimer);
    s.staleDragTimer = setTimeout(() => {
      if (state.current.active && state.current.pointerId === e.pointerId) endDrag();
    }, 4000);

    // Briefly ripple the refraction stronger while actively dragging, then
    // restore on release — ties the SVG filter into the drag interaction
    // instead of only the CSS skew/scale squish.
    s.baseRefraction = readCurrentRefraction();
    updateLiquidGlassFilter(filterDefaults.id, { scale: s.baseRefraction + DRAG_REFRACTION_BOOST });

    spawnRipple(el, e.clientX - rect.left, e.clientY - rect.top);
  }, [elRef, onBringToFront, readCurrentRefraction]);

  const onPointerMove = useCallback((e) => {
    const s = state.current;
    if (!s.active || e.pointerId !== s.pointerId) return;

    const el = elRef.current;
    if (!el) return;

    const dx = e.clientX - s.startX;
    const dy = e.clientY - s.startY;
    const vx = e.clientX - s.prevX;
    const vy = e.clientY - s.prevY;
    s.prevX = e.clientX;
    s.prevY = e.clientY;

    const rect = el.getBoundingClientRect();
    const { left, top } = clampPosition(
      s.originLeft + dx,
      s.originTop  + dy,
      rect.width,
      rect.height,
    );
    onMove(left, top);

    const { lead, trail } = computeCornerPull(vx, vy, s.cornerPullStrength);

    el.style.setProperty("--drag-skew-x", `${computeSkewX(vx, s.skewStrength)}deg`);
    el.style.setProperty("--drag-skew-y", `${computeSkewY(vy, s.skewStrength)}deg`);
    el.style.setProperty("--drag-scale",  `${computeScale(vx, vy, s.scaleSensitivity, s.scaleMax)}`);
    el.style.setProperty("--drag-radius-lead",  `${lead}px`);
    el.style.setProperty("--drag-radius-trail", `${trail}px`);
  }, [elRef, onMove]);

  const endDrag = useCallback(() => {
    const s = state.current;
    clearTimeout(s.staleDragTimer);
    if (!s.active) return;
    s.active    = false;
    s.pointerId = null;

    const el = elRef.current;
    if (el) {
      el.classList.remove("is-dragging");
      // CSS transition springs the element back from the distorted state.
      el.style.setProperty("--drag-skew-x", "0deg");
      el.style.setProperty("--drag-skew-y", "0deg");
      el.style.setProperty("--drag-scale",  "1");
      el.style.setProperty("--drag-radius-lead",  "0px");
      el.style.setProperty("--drag-radius-trail", "0px");
      el.style.setProperty("--drag-origin-x", "50%");
      el.style.setProperty("--drag-origin-y", "50%");
    }

    if (s.baseRefraction !== null) {
      updateLiquidGlassFilter(filterDefaults.id, { scale: s.baseRefraction });
      s.baseRefraction = null;
    }
  }, [elRef]);

  return {
    onPointerDown,
    onPointerMove,
    onPointerUp:     endDrag,
    onPointerCancel: endDrag,
  };
}

function spawnRipple(el, x, y) {
  const ripple = document.createElement("span");
  ripple.className  = "ripple";
  ripple.style.left = `${x}px`;
  ripple.style.top  = `${y}px`;
  el.appendChild(ripple);
  ripple.addEventListener("animationend", () => ripple.remove(), { once: true });
}
