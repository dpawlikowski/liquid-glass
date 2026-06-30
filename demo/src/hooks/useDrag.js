import { useCallback, useRef } from "react";
import {
  computeSkewX,
  computeSkewY,
  computeScale,
  clampPosition,
} from "../utils/dragMath.js";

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
  });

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

    el.setPointerCapture(e.pointerId);
    el.classList.add("is-dragging");
    onBringToFront?.();

    spawnRipple(el, e.clientX - rect.left, e.clientY - rect.top);
  }, [elRef, onBringToFront]);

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

    el.style.setProperty("--drag-skew-x", `${computeSkewX(vx)}deg`);
    el.style.setProperty("--drag-skew-y", `${computeSkewY(vy)}deg`);
    el.style.setProperty("--drag-scale",  `${computeScale(vx, vy)}`);
  }, [elRef, onMove]);

  const endDrag = useCallback(() => {
    const s = state.current;
    if (!s.active) return;
    s.active    = false;
    s.pointerId = null;

    const el = elRef.current;
    if (!el) return;
    el.classList.remove("is-dragging");
    // CSS transition springs the element back from the distorted state.
    el.style.setProperty("--drag-skew-x", "0deg");
    el.style.setProperty("--drag-skew-y", "0deg");
    el.style.setProperty("--drag-scale",  "1");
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
