/**
 * Two pieces of useDrag.js behavior that tests/drag-window-dom.test.js
 * explicitly calls out as untested (its own header comment scopes itself to
 * the skew/scale/corner-pull squish only):
 *
 * 1. computeDragOrigin's DOM wiring — --drag-origin-x/--drag-origin-y must be
 *    derived from the actual pointerdown grab point (not the element center),
 *    or corner-grabbed windows read as pivoting into a trapezoid. Reset to
 *    50%/50% on release.
 * 2. DRAG_REFRACTION_BOOST — the SVG filter's displacement scale should
 *    ripple up by this amount while dragging and restore to the pre-drag
 *    value (not a hardcoded default) on release, so the effect reflects
 *    whatever refraction the user has configured.
 *
 * Mirrors useDrag.js's onPointerDown/endDrag bodies against real DOM
 * PointerEvents via happy-dom, the same approach drag-window-dom.test.js uses.
 */
import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { Window } from "happy-dom";
import { computeDragOrigin } from "../demo/src/utils/dragMath.js";
import { injectLiquidGlassFilter, updateLiquidGlassFilter, filterDefaults } from "../dist/index.js";
import { DRAG_REFRACTION_BOOST } from "../dist/core/constants.js";

let win;

beforeEach(() => {
  win = new Window({ url: "http://localhost/" });
  global.window = win;
  global.document = win.document;
  global.PointerEvent = win.PointerEvent;
  document.body.innerHTML = '<div id="win"></div>';
});

afterEach(() => {
  delete global.window;
  delete global.document;
  delete global.PointerEvent;
});

function readRefractionScale() {
  const displacement = document.getElementById(filterDefaults.id)?.querySelector("feDisplacementMap");
  return Number(displacement.getAttribute("scale"));
}

// Mirrors useDrag.js's onPointerDown/endDrag exactly for the two behaviors
// under test here (grab-point origin + refraction boost/restore).
function wireDragHandlers(el) {
  const s = { active: false, baseRefraction: null };

  el.addEventListener("pointerdown", (e) => {
    s.active = true;
    const rect = el.getBoundingClientRect();
    const origin = computeDragOrigin(e.clientX, e.clientY, rect);
    el.style.setProperty("--drag-origin-x", `${origin.x}%`);
    el.style.setProperty("--drag-origin-y", `${origin.y}%`);
    el.classList.add("is-dragging");

    s.baseRefraction = readRefractionScale();
    updateLiquidGlassFilter(filterDefaults.id, { scale: s.baseRefraction + DRAG_REFRACTION_BOOST });
  });

  function endDrag() {
    if (!s.active) return;
    s.active = false;
    el.classList.remove("is-dragging");
    el.style.setProperty("--drag-origin-x", "50%");
    el.style.setProperty("--drag-origin-y", "50%");
    if (s.baseRefraction !== null) {
      updateLiquidGlassFilter(filterDefaults.id, { scale: s.baseRefraction });
      s.baseRefraction = null;
    }
  }
  el.addEventListener("pointerup", endDrag);
  return { endDrag };
}

describe("drag-time grab-point origin + refraction boost", () => {
  it("writes --drag-origin-x/y from the pointerdown grab point, not the element center", () => {
    injectLiquidGlassFilter({ id: filterDefaults.id });
    const el = document.getElementById("win");
    el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 200, height: 100, right: 200, bottom: 100 });
    wireDragHandlers(el);

    // Grabbed near the top-left corner, not the center.
    el.dispatchEvent(new win.PointerEvent("pointerdown", { clientX: 10, clientY: 5, pointerId: 1, bubbles: true }));

    assert.equal(el.style.getPropertyValue("--drag-origin-x"), "5%");
    assert.equal(el.style.getPropertyValue("--drag-origin-y"), "5%");
  });

  it("resets --drag-origin-x/y to 50%/50% on release", () => {
    injectLiquidGlassFilter({ id: filterDefaults.id });
    const el = document.getElementById("win");
    el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 200, height: 100, right: 200, bottom: 100 });
    const { endDrag } = wireDragHandlers(el);

    el.dispatchEvent(new win.PointerEvent("pointerdown", { clientX: 10, clientY: 5, pointerId: 1, bubbles: true }));
    assert.notEqual(el.style.getPropertyValue("--drag-origin-x"), "50%");

    endDrag();
    assert.equal(el.style.getPropertyValue("--drag-origin-x"), "50%");
    assert.equal(el.style.getPropertyValue("--drag-origin-y"), "50%");
  });

  it("boosts the SVG filter's displacement scale by DRAG_REFRACTION_BOOST while dragging", () => {
    injectLiquidGlassFilter({ id: filterDefaults.id, scale: 21 });
    const el = document.getElementById("win");
    el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 200, height: 100, right: 200, bottom: 100 });
    wireDragHandlers(el);

    el.dispatchEvent(new win.PointerEvent("pointerdown", { clientX: 10, clientY: 5, pointerId: 1, bubbles: true }));

    assert.equal(readRefractionScale(), 21 + DRAG_REFRACTION_BOOST);
  });

  it("restores the pre-drag refraction scale (not a hardcoded default) on release", () => {
    injectLiquidGlassFilter({ id: filterDefaults.id, scale: 12 }); // a non-default configured value
    const el = document.getElementById("win");
    el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 200, height: 100, right: 200, bottom: 100 });
    const { endDrag } = wireDragHandlers(el);

    el.dispatchEvent(new win.PointerEvent("pointerdown", { clientX: 10, clientY: 5, pointerId: 1, bubbles: true }));
    assert.equal(readRefractionScale(), 12 + DRAG_REFRACTION_BOOST);

    endDrag();
    assert.equal(readRefractionScale(), 12);
  });
});
