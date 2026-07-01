/**
 * Tests for seek-bar slider math — same style as drag-distortion.test.js.
 * All formulas are imported from sliderMath.js, the same module used by the
 * MediaPlayer seek bar, so changing the math there surfaces here.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  pctFromClientX,
  stepValue,
  pctFromKey,
  SLIDER_KEYBOARD_STEP,
} from "../demo/src/utils/sliderMath.js";

const TRACK = { left: 100, width: 200 };

describe("pctFromClientX", () => {
  it("returns 0 at the left edge", () => {
    assert.equal(pctFromClientX(100, TRACK), 0);
  });

  it("returns 100 at the right edge", () => {
    assert.equal(pctFromClientX(300, TRACK), 100);
  });

  it("returns 50 at the midpoint", () => {
    assert.equal(pctFromClientX(200, TRACK), 50);
  });

  it("clamps below the left edge to 0", () => {
    assert.equal(pctFromClientX(-500, TRACK), 0);
  });

  it("clamps beyond the right edge to 100", () => {
    assert.equal(pctFromClientX(9999, TRACK), 100);
  });

  it("returns 0 for a zero-width track instead of NaN/Infinity", () => {
    assert.equal(pctFromClientX(150, { left: 100, width: 0 }), 0);
  });

  it("tracks continuously across a simulated drag, not just one click", () => {
    const samples = [120, 150, 180, 220, 260].map(x => pctFromClientX(x, TRACK));
    for (let i = 1; i < samples.length; i++) {
      assert.ok(samples[i] >= samples[i - 1], "percent should be monotonic for monotonic clientX");
    }
    assert.deepEqual(samples, [10, 25, 40, 60, 80]);
  });
});

describe("stepValue", () => {
  it("increases by one step for delta +1", () => {
    assert.equal(stepValue(50, 1), 50 + SLIDER_KEYBOARD_STEP);
  });

  it("decreases by one step for delta -1", () => {
    assert.equal(stepValue(50, -1), 50 - SLIDER_KEYBOARD_STEP);
  });

  it("clamps at 0", () => {
    assert.equal(stepValue(0, -1), 0);
  });

  it("clamps at 100", () => {
    assert.equal(stepValue(100, 1), 100);
  });

  it("honours a custom step size", () => {
    assert.equal(stepValue(50, 1, 10), 60);
  });
});

describe("pctFromKey", () => {
  it("ArrowRight increases value", () => {
    assert.equal(pctFromKey("ArrowRight", 50), 51);
  });

  it("ArrowLeft decreases value", () => {
    assert.equal(pctFromKey("ArrowLeft", 50), 49);
  });

  it("ArrowUp increases value", () => {
    assert.equal(pctFromKey("ArrowUp", 50), 51);
  });

  it("ArrowDown decreases value", () => {
    assert.equal(pctFromKey("ArrowDown", 50), 49);
  });

  it("Home jumps to 0", () => {
    assert.equal(pctFromKey("Home", 73), 0);
  });

  it("End jumps to 100", () => {
    assert.equal(pctFromKey("End", 12), 100);
  });

  it("returns null for unhandled keys", () => {
    assert.equal(pctFromKey("Tab", 50), null);
    assert.equal(pctFromKey("a", 50), null);
  });
});
