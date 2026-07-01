/**
 * UI/DOM test for the draggable window's live squish transform.
 *
 * Regression guard for two related bugs found in one session:
 *
 * 1. "Drag stretch doesn't do anything" — the demo's DRAG_DISTORTION_PRESETS
 *    (none/subtle/elastic/wild) write --drag-skew-strength/
 *    --drag-corner-pull-strength/--drag-scale-sensitivity/--drag-scale-max,
 *    which useDrag.js reads on pointerdown and feeds into dragMath.js's pure
 *    functions on every pointermove. This test wires those exact functions
 *    to real DOM PointerEvents (mirroring useDrag.js's onPointerMove body,
 *    the same pairing tests/seek-bar-dom.test.js already uses for
 *    MediaPlayer's seek bar) and asserts the written custom properties
 *    actually change with the selected preset's strength.
 *
 * 2. Separately — and NOT re-testable here, since happy-dom doesn't run
 *    real CSS animations/cascade — a paused (not fully removed) CSS
 *    `animation: kfWindowFloat ...` kept owning the `transform` property
 *    over the static skew/scale rule while dragging, so none of the values
 *    this test verifies ever actually painted. That half of the bug is
 *    guarded at the CSS-source level instead; see
 *    tests/drag-window-css.test.js.
 */
import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { Window } from "happy-dom";
import {
  computeSkewX,
  computeSkewY,
  computeScale,
  computeCornerPull,
  computeDragOrigin,
  clampPosition,
} from "../demo/src/utils/dragMath.js";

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

// Mirrors useDrag.js's onPointerDown/onPointerMove/endDrag exactly, minus
// the React plumbing (refs/callbacks) and the SVG-filter refraction boost,
// which are irrelevant to what gets written to --drag-*.
function wireDragHandlers(el, { skewStrength, cornerPullStrength, scaleSensitivity, scaleMax }) {
  const s = { active: false, pointerId: null, startX: 0, startY: 0, prevX: 0, prevY: 0 };

  el.addEventListener("pointerdown", (e) => {
    s.active = true;
    s.pointerId = e.pointerId;
    s.startX = s.prevX = e.clientX;
    s.startY = s.prevY = e.clientY;
    const origin = computeDragOrigin(e.clientX, e.clientY, el.getBoundingClientRect());
    el.style.setProperty("--drag-origin-x", `${origin.x}%`);
    el.style.setProperty("--drag-origin-y", `${origin.y}%`);
    el.classList.add("is-dragging");
  });

  el.addEventListener("pointermove", (e) => {
    if (!s.active || e.pointerId !== s.pointerId) return;
    const vx = e.clientX - s.prevX;
    const vy = e.clientY - s.prevY;
    s.prevX = e.clientX;
    s.prevY = e.clientY;

    const { lead, trail } = computeCornerPull(vx, vy, cornerPullStrength);
    el.style.setProperty("--drag-skew-x", `${computeSkewX(vx, skewStrength)}deg`);
    el.style.setProperty("--drag-skew-y", `${computeSkewY(vy, skewStrength)}deg`);
    el.style.setProperty("--drag-scale", `${computeScale(vx, vy, scaleSensitivity, scaleMax)}`);
    el.style.setProperty("--drag-radius-lead", `${lead}px`);
    el.style.setProperty("--drag-radius-trail", `${trail}px`);
  });

  function endDrag() {
    if (!s.active) return;
    s.active = false;
    el.classList.remove("is-dragging");
    el.style.setProperty("--drag-skew-x", "0deg");
    el.style.setProperty("--drag-skew-y", "0deg");
    el.style.setProperty("--drag-scale", "1");
    el.style.setProperty("--drag-radius-lead", "0px");
    el.style.setProperty("--drag-radius-trail", "0px");
  }
  el.addEventListener("pointerup", endDrag);
  return { endDrag };
}

function drag(el, from, to) {
  el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 200, height: 100, right: 200, bottom: 100 });
  el.dispatchEvent(new win.PointerEvent("pointerdown", { clientX: from.x, clientY: from.y, pointerId: 1, bubbles: true }));
  el.dispatchEvent(new win.PointerEvent("pointermove", { clientX: to.x, clientY: to.y, pointerId: 1, bubbles: true }));
}

describe("drag window — live squish transform reflects the selected 'Drag stretch' preset", () => {
  it("'none' (skew 0, cornerPull 0, sensitivity 0, max 1) never distorts the window", () => {
    const el = document.getElementById("win");
    wireDragHandlers(el, { skewStrength: 0, cornerPullStrength: 0, scaleSensitivity: 0, scaleMax: 1 });

    drag(el, { x: 0, y: 0 }, { x: 60, y: 40 });

    assert.equal(el.style.getPropertyValue("--drag-skew-x"), "0deg");
    assert.equal(el.style.getPropertyValue("--drag-skew-y"), "0deg");
    assert.equal(el.style.getPropertyValue("--drag-scale"), "1");
    assert.equal(el.style.getPropertyValue("--drag-radius-lead"), "0px");
    assert.equal(el.style.getPropertyValue("--drag-radius-trail"), "0px");
  });

  it("'wild' (skew 0.42, cornerPull 0.42, sensitivity 0.0014, max 1.12) visibly distorts the window", () => {
    const el = document.getElementById("win");
    wireDragHandlers(el, { skewStrength: 0.42, cornerPullStrength: 0.42, scaleSensitivity: 0.0014, scaleMax: 1.12 });

    drag(el, { x: 0, y: 0 }, { x: 60, y: 40 });

    assert.notEqual(el.style.getPropertyValue("--drag-skew-x"), "0deg");
    assert.notEqual(el.style.getPropertyValue("--drag-skew-y"), "0deg");
    assert.equal(el.style.getPropertyValue("--drag-scale"), "1.12"); // clamped at this preset's max
    assert.notEqual(el.style.getPropertyValue("--drag-radius-lead"), "0px");
  });

  it("a stronger preset produces a visibly larger distortion than a weaker one for the same motion", () => {
    const subtle = document.getElementById("win");
    wireDragHandlers(subtle, { skewStrength: 0.16, cornerPullStrength: 0.18, scaleSensitivity: 0.0004, scaleMax: 1.02 });
    drag(subtle, { x: 0, y: 0 }, { x: 60, y: 40 });
    const subtleScale = Number(subtle.style.getPropertyValue("--drag-scale"));

    document.body.innerHTML = '<div id="win2"></div>';
    const wild = document.getElementById("win2");
    wireDragHandlers(wild, { skewStrength: 0.42, cornerPullStrength: 0.42, scaleSensitivity: 0.0014, scaleMax: 1.12 });
    drag(wild, { x: 0, y: 0 }, { x: 60, y: 40 });
    const wildScale = Number(wild.style.getPropertyValue("--drag-scale"));

    assert.ok(wildScale > subtleScale, `expected wild (${wildScale}) > subtle (${subtleScale})`);
  });

  it("releasing the pointer resets every --drag-* property to neutral", () => {
    const el = document.getElementById("win");
    const { endDrag } = wireDragHandlers(el, { skewStrength: 0.42, cornerPullStrength: 0.42, scaleSensitivity: 0.0014, scaleMax: 1.12 });

    drag(el, { x: 0, y: 0 }, { x: 60, y: 40 });
    assert.notEqual(el.style.getPropertyValue("--drag-scale"), "1");

    endDrag();
    assert.equal(el.style.getPropertyValue("--drag-skew-x"), "0deg");
    assert.equal(el.style.getPropertyValue("--drag-skew-y"), "0deg");
    assert.equal(el.style.getPropertyValue("--drag-scale"), "1");
    assert.equal(el.style.getPropertyValue("--drag-radius-lead"), "0px");
    assert.equal(el.style.getPropertyValue("--drag-radius-trail"), "0px");
    assert.ok(!el.classList.contains("is-dragging"));
  });
});
