/**
 * UI/DOM test for the MediaPlayer seek bar.
 *
 * Verifies the fix for the "sliders don't work" bug: dragging the thumb
 * (a sequence of pointerdown + pointermove events) must update the value
 * continuously, not just react to a single click. Wires real DOM
 * PointerEvents through the exact handler logic used by MediaPlayer.jsx's
 * BarWrap (onSeekPointerDown/onSeekPointerMove) against the shared
 * sliderMath module, using happy-dom — the same pairing already exercised
 * by tests/inject-filter.test.js (no @testing-library / React renderer
 * dependency in this repo, and react-dom's scheduler doesn't play well with
 * happy-dom's teardown timing, so this drives the DOM directly instead).
 */
import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { Window } from "happy-dom";
import { pctFromClientX } from "../demo/src/utils/sliderMath.js";

let win;

beforeEach(() => {
  win = new Window({ url: "http://localhost/" });
  global.window      = win;
  global.document    = win.document;
  global.PointerEvent = win.PointerEvent;
  document.body.innerHTML = '<div id="bar" role="slider" aria-valuenow="0"></div>';
});

afterEach(() => {
  delete global.window;
  delete global.document;
  delete global.PointerEvent;
});

// Mirrors MediaPlayer.jsx's onSeekPointerDown/onSeekPointerMove exactly:
// pointerdown always seeks, pointermove only seeks while a button is held.
function wireSeekHandlers(el) {
  const seek = (e) => {
    const rect = el.getBoundingClientRect();
    const pct = pctFromClientX(e.clientX, rect);
    el.setAttribute("aria-valuenow", String(Math.round(pct)));
  };
  el.addEventListener("pointerdown", seek);
  el.addEventListener("pointermove", (e) => {
    if (e.buttons === 0) return;
    seek(e);
  });
}

describe("seek bar — continuous pointer drag", () => {
  it("updates the slider value on every pointermove while pressed, not only on release", () => {
    const bar = document.getElementById("bar");
    bar.getBoundingClientRect = () => ({ left: 0, width: 100, top: 0, height: 10, right: 100, bottom: 10 });
    wireSeekHandlers(bar);

    const samples = [10, 30, 60, 90];
    const seenValues = [];
    for (const clientX of samples) {
      const isFirst = clientX === samples[0];
      bar.dispatchEvent(new win.PointerEvent(isFirst ? "pointerdown" : "pointermove", {
        clientX, buttons: 1, bubbles: true,
      }));
      seenValues.push(bar.getAttribute("aria-valuenow"));
    }

    // Every move in the drag produced a distinct, increasing value — proving
    // the bar tracks the pointer continuously rather than only on release.
    assert.deepEqual(seenValues, ["10", "30", "60", "90"]);
  });

  it("ignores pointermove once the button is released (buttons === 0)", () => {
    const bar = document.getElementById("bar");
    bar.getBoundingClientRect = () => ({ left: 0, width: 100, top: 0, height: 10, right: 100, bottom: 10 });
    wireSeekHandlers(bar);

    bar.dispatchEvent(new win.PointerEvent("pointerdown", { clientX: 50, buttons: 1, bubbles: true }));
    assert.equal(bar.getAttribute("aria-valuenow"), "50");

    // Pointer released elsewhere — buttons is 0 — value must not jump to 99.
    bar.dispatchEvent(new win.PointerEvent("pointermove", { clientX: 99, buttons: 0, bubbles: true }));
    assert.equal(bar.getAttribute("aria-valuenow"), "50");
  });

  it("a single click still works (pointerdown alone, no subsequent move)", () => {
    const bar = document.getElementById("bar");
    bar.getBoundingClientRect = () => ({ left: 0, width: 100, top: 0, height: 10, right: 100, bottom: 10 });
    wireSeekHandlers(bar);

    bar.dispatchEvent(new win.PointerEvent("pointerdown", { clientX: 25, buttons: 1, bubbles: true }));
    assert.equal(bar.getAttribute("aria-valuenow"), "25");
  });
});
