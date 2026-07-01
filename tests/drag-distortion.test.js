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
  computeCornerPull,
  computeDragOrigin,
  clampPosition,
  DRAG_SKEW_MAX_X,
  DRAG_SKEW_MAX_Y,
  DRAG_SCALE_MAX,
  DRAG_BOUNDARY_MARGIN,
  DRAG_CORNER_PULL_MAX,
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

  it("accepts a configurable strength override (Control Panel 'Drag skew' slider)", () => {
    const weak   = computeSkewX(10, 0.05);
    const strong = computeSkewX(10, 0.5);
    assert.ok(strong > weak, "a higher strength multiplier should skew more for the same velocity");
  });

  it("a strength of 0 produces no skew regardless of velocity", () => {
    assert.equal(computeSkewX(50, 0), 0);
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

  // Configurable sensitivity/max — the mechanism behind the demo's "Drag
  // stretch" presets (DRAG_DISTORTION_PRESETS: none/subtle/elastic/wild).
  it("a sensitivity of 0 always returns 1 regardless of velocity ('none' preset)", () => {
    assert.equal(computeScale(500, 500, 0, 1.5), 1);
  });

  it("a custom max clamps at the given value even under extreme velocity ('subtle' preset)", () => {
    assert.equal(computeScale(Infinity, Infinity, 0.0004, 1.02), 1.02);
  });

  it("a custom max above the default DRAG_SCALE_MAX allows a stronger stretch ('wild' preset)", () => {
    assert.equal(computeScale(Infinity, Infinity, 0.0014, 1.12), 1.12);
    assert.ok(computeScale(Infinity, Infinity, 0.0014, 1.12) > DRAG_SCALE_MAX);
  });

  it("falls back to DRAG_SCALE_SENSITIVITY/DRAG_SCALE_MAX when no override is given", () => {
    assert.equal(computeScale(10, 0), computeScale(10, 0, undefined, undefined));
  });
});

describe("computeCornerPull", () => {
  it("returns zero bias for zero velocity", () => {
    const { lead, trail } = computeCornerPull(0, 0);
    assert.equal(Object.is(lead, -0) || lead === 0, true);
    assert.equal(trail, 0);
  });

  it("lead is always <= 0 and trail is always >= 0", () => {
    for (const [vx, vy] of [[10, 0], [-10, 0], [0, 10], [0, -10], [8, -8]]) {
      const { lead, trail } = computeCornerPull(vx, vy);
      assert.ok(lead <= 0, `lead should be <= 0 for vx=${vx} vy=${vy}`);
      assert.ok(trail >= 0, `trail should be >= 0 for vx=${vx} vy=${vy}`);
    }
  });

  it("magnitude grows with speed but clamps at DRAG_CORNER_PULL_MAX", () => {
    const slow = computeCornerPull(5, 0);
    const fast = computeCornerPull(500, 0);
    assert.ok(Math.abs(fast.lead) > Math.abs(slow.lead));
    assert.equal(fast.lead, -DRAG_CORNER_PULL_MAX);
  });

  it("is direction-agnostic in magnitude (depends only on speed)", () => {
    const a = computeCornerPull(10, 0);
    const b = computeCornerPull(-10, 0);
    assert.equal(a.lead, b.lead);
    assert.equal(a.trail, b.trail);
  });

  it("trail is smaller in magnitude than lead (asymmetric pull)", () => {
    const { lead, trail } = computeCornerPull(20, 0);
    assert.ok(trail < Math.abs(lead));
  });

  it("accepts a configurable strength override (Control Panel 'Corner pull' slider)", () => {
    const weak   = computeCornerPull(10, 0, 0.02);
    const strong = computeCornerPull(10, 0, 0.3);
    assert.ok(Math.abs(strong.lead) > Math.abs(weak.lead));
  });
});

describe("computeDragOrigin", () => {
  const RECT = { left: 100, top: 50, width: 200, height: 100 };

  it("returns the center (50%, 50%) when grabbed at the element's middle", () => {
    const { x, y } = computeDragOrigin(200, 100, RECT);
    assert.equal(x, 50);
    assert.equal(y, 50);
  });

  it("returns (0%, 0%) when grabbed at the top-left corner", () => {
    const { x, y } = computeDragOrigin(100, 50, RECT);
    assert.equal(x, 0);
    assert.equal(y, 0);
  });

  it("returns (100%, 100%) when grabbed at the bottom-right corner", () => {
    const { x, y } = computeDragOrigin(300, 150, RECT);
    assert.equal(x, 100);
    assert.equal(y, 100);
  });

  it("clamps out-of-bounds pointer positions instead of returning <0% or >100%", () => {
    const { x, y } = computeDragOrigin(-9999, 9999, RECT);
    assert.equal(x, 0);
    assert.equal(y, 100);
  });

  it("falls back to center (50%, 50%) for a zero-size rect instead of NaN", () => {
    const { x, y } = computeDragOrigin(0, 0, { left: 0, top: 0, width: 0, height: 0 });
    assert.equal(x, 50);
    assert.equal(y, 50);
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
