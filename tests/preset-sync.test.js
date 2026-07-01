/**
 * Unit tests for ControlPanel.jsx's matchPreset helper.
 *
 * The "Preset" and "Drag stretch" <select>s used to just remember the last
 * value a user picked, so hand-tuning one slider afterward left the select
 * showing a preset name ("Elastic") that no longer matched the actual slider
 * values — a misleading "which settings am I actually using?" state. This
 * guards the pure matching logic that fixes it: the select should fall back
 * to a "Custom" option whenever the live values don't exactly match any
 * named preset.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { matchPreset } from "../demo/src/utils/presetMath.js";

const PRESETS = {
  vivid:  { blur: 8,  refraction: 21, saturate: 200, opacity: 40 },
  subtle: { blur: 14, refraction: 10, saturate: 140, opacity: 28 },
};

describe("matchPreset", () => {
  it("returns the matching preset key on an exact match", () => {
    assert.equal(matchPreset({ blur: 8, refraction: 21, saturate: 200, opacity: 40 }, PRESETS), "vivid");
    assert.equal(matchPreset({ blur: 14, refraction: 10, saturate: 140, opacity: 28 }, PRESETS), "subtle");
  });

  it("returns null when no preset matches (i.e. the user hand-tuned a slider)", () => {
    assert.equal(matchPreset({ blur: 9, refraction: 21, saturate: 200, opacity: 40 }, PRESETS), null);
  });

  it("does not false-match on a partial overlap with extra unrelated keys in `values`", () => {
    const values = { blur: 8, refraction: 21, saturate: 200, opacity: 40, extraneous: 1 };
    assert.equal(matchPreset(values, PRESETS), "vivid");
  });

  it("returns null against an empty presets object", () => {
    assert.equal(matchPreset({ blur: 8 }, {}), null);
  });
});
