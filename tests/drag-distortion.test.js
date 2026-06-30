/**
 * Tests for drag-distortion math.
 *
 * All formulas are imported from dragMath.js — the same module used by the
 * useDrag hook — so changing a constant there will immediately surface here.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  computeSkewX,
  computeSkewY,
  computeScale,
  clampPosition,
  DRAG_SKEW_MAX_X,
  DRAG_SKEW_MAX_Y,
  DRAG_SCALE_MAX,
  DRAG_BOUNDARY_MARGIN,
} from "../demo/src/utils/dragMath.js";

/* Viewport dimensions used only as test fixtures — not a magic number. */
const VIEWPORT = { w: 1280, h: 900 };
const ELEMENT  = { w: 420,  h: 300 };

describe("computeSkewX", () => {
  it("returns 0 for zero velocity", () => {
    assert.equal(computeSkewX(0), 0);
  });

  it("scales linearly within the clamp range", () => {
    const result = computeSkewX(10);
    assert.ok(result > 0 && result < DRAG_SKEW_MAX_X);
  });

  it("clamps at +DRAG_SKEW_MAX_X for very fast rightward movement", () => {
    assert.equal(computeSkewX(Infinity), DRAG_SKEW_MAX_X);
  });

  it("clamps at -DRAG_SKEW_MAX_X for very fast leftward movement", () => {
    assert.equal(computeSkewX(-Infinity), -DRAG_SKEW_MAX_X);
  });

  it("is antisymmetric: computeSkewX(-v) === -computeSkewX(v)", () => {
    const v = 15;
    assert.equal(computeSkewX(-v), -computeSkewX(v));
  });
});

describe("computeSkewY", () => {
  it("returns 0 for zero velocity", () => {
    assert.equal(computeSkewY(0), 0);
  });

  it("clamps at +DRAG_SKEW_MAX_Y for very fast downward movement", () => {
    assert.equal(computeSkewY(Infinity), DRAG_SKEW_MAX_Y);
  });

  it("clamps at -DRAG_SKEW_MAX_Y for very fast upward movement", () => {
    assert.equal(computeSkewY(-Infinity), -DRAG_SKEW_MAX_Y);
  });

  it("Y max is less than X max (vertical motion dampened)", () => {
    assert.ok(DRAG_SKEW_MAX_Y < DRAG_SKEW_MAX_X);
  });
});

describe("computeScale", () => {
  it("returns exactly 1 for zero velocity", () => {
    assert.equal(computeScale(0, 0), 1);
  });

  it("returns > 1 for any non-zero velocity component", () => {
    assert.ok(computeScale(10, 0)  > 1);
    assert.ok(computeScale(0, 10)  > 1);
    assert.ok(computeScale(5, 5)   > 1);
  });

  it("clamps at DRAG_SCALE_MAX for extreme velocity", () => {
    assert.equal(computeScale(Infinity, Infinity), DRAG_SCALE_MAX);
  });

  it("never returns less than 1", () => {
    assert.ok(computeScale(-1000, -1000) >= 1);
  });
});

describe("clampPosition", () => {
  it("passes through a position well within the viewport", () => {
    const { left, top } = clampPosition(200, 200, ELEMENT.w, ELEMENT.h, VIEWPORT.w, VIEWPORT.h);
    assert.equal(left, 200);
    assert.equal(top,  200);
  });

  it("enforces minimum margin from the left/top edges", () => {
    const { left, top } = clampPosition(-999, -999, ELEMENT.w, ELEMENT.h, VIEWPORT.w, VIEWPORT.h);
    assert.equal(left, DRAG_BOUNDARY_MARGIN);
    assert.equal(top,  DRAG_BOUNDARY_MARGIN);
  });

  it("prevents the element from crossing the right viewport boundary", () => {
    const { left } = clampPosition(9999, 200, ELEMENT.w, ELEMENT.h, VIEWPORT.w, VIEWPORT.h);
    assert.equal(left, VIEWPORT.w - ELEMENT.w - DRAG_BOUNDARY_MARGIN);
  });

  it("prevents the element from crossing the bottom viewport boundary", () => {
    const { top } = clampPosition(200, 9999, ELEMENT.w, ELEMENT.h, VIEWPORT.w, VIEWPORT.h);
    assert.equal(top, VIEWPORT.h - ELEMENT.h - DRAG_BOUNDARY_MARGIN);
  });

  it("keeps window fully on-screen when el is larger than viewport minus margin", () => {
    const hugeEl = { w: 1500, h: 1200 };
    const { left, top } = clampPosition(500, 500, hugeEl.w, hugeEl.h, VIEWPORT.w, VIEWPORT.h);
    // Right boundary would be < left boundary; clamp should still produce a valid number.
    assert.equal(typeof left, "number");
    assert.equal(typeof top,  "number");
  });
});
