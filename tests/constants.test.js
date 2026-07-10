/**
 * Tests for src/core/constants.js
 *
 * Verifies that the exported constants are the correct types, have sensible
 * values, and remain mutually consistent (e.g. MIN < MAX, ratios > 1).
 * These tests will catch accidental edits to shared configuration values that
 * would silently break filter behaviour and clamping elsewhere.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  SCALE_MIN,
  SCALE_MAX,
  FREQUENCY_PEAK_RATIO,
  FILTER_REGION_MARGIN,
  FILTER_REGION_SIZE,
  DEFAULT_FILTER_ID,
  FILTER_DEFAULTS,
  OPACITY_MIN,
  OPACITY_MAX,
  PULSE_DURATION_DEFAULT,
  PULSE_AMPLITUDE_DEFAULT,
  DRAG_ONLY_TRANSITION,
  DRAG_REFRACTION_BOOST,
  DRAG_RETURN_PRESETS,
  DRAG_RETURN_DEFAULT,
  LIQUID_GLASS_LIMITS,
  PRESETS,
  PRESET_DEFAULT,
} from "../dist/core/constants.js";

describe("SCALE_MIN / SCALE_MAX", () => {
  it("SCALE_MIN is 0", () => assert.equal(SCALE_MIN, 0));
  it("SCALE_MAX is 25", () => assert.equal(SCALE_MAX, 25));
  it("SCALE_MIN < SCALE_MAX", () => assert.ok(SCALE_MIN < SCALE_MAX));
});

describe("FREQUENCY_PEAK_RATIO", () => {
  it("is a number greater than 1 (peak must exceed resting frequency)", () => {
    assert.equal(typeof FREQUENCY_PEAK_RATIO, "number");
    assert.ok(FREQUENCY_PEAK_RATIO > 1);
  });

  it("produces a peak frequency strictly above the base when applied", () => {
    const base = FILTER_DEFAULTS.baseFrequency;
    const peak = base * FREQUENCY_PEAK_RATIO;
    assert.ok(peak > base);
  });
});

describe("FILTER_REGION_MARGIN / FILTER_REGION_SIZE", () => {
  it("FILTER_REGION_MARGIN is a percentage string", () => {
    assert.ok(typeof FILTER_REGION_MARGIN === "string");
    assert.ok(FILTER_REGION_MARGIN.endsWith("%"));
  });

  it("FILTER_REGION_SIZE is a percentage string", () => {
    assert.ok(typeof FILTER_REGION_SIZE === "string");
    assert.ok(FILTER_REGION_SIZE.endsWith("%"));
  });

  it("SIZE equals 100% + 2 * MARGIN (filter extends equally each side)", () => {
    const margin = parseFloat(FILTER_REGION_MARGIN);
    const size   = parseFloat(FILTER_REGION_SIZE);
    assert.equal(size, 100 + margin * 2);
  });
});

describe("DEFAULT_FILTER_ID", () => {
  it("is a non-empty string", () => {
    assert.equal(typeof DEFAULT_FILTER_ID, "string");
    assert.ok(DEFAULT_FILTER_ID.length > 0);
  });

  it("is a valid HTML id (no spaces, starts with letter)", () => {
    assert.ok(/^[a-zA-Z][^\s]*$/.test(DEFAULT_FILTER_ID));
  });

  it("matches FILTER_DEFAULTS.id", () => {
    assert.equal(DEFAULT_FILTER_ID, FILTER_DEFAULTS.id);
  });
});

describe("OPACITY_MIN / OPACITY_MAX", () => {
  it("MIN < MAX", () => assert.ok(OPACITY_MIN < OPACITY_MAX));
  it("both fall within the valid opacity range [0, 1]", () => {
    assert.ok(OPACITY_MIN >= 0 && OPACITY_MIN <= 1);
    assert.ok(OPACITY_MAX >= 0 && OPACITY_MAX <= 1);
  });
  it("FILTER_DEFAULTS-independent resting opacity (0.58) falls within bounds", () => {
    assert.ok(0.58 >= OPACITY_MIN && 0.58 <= OPACITY_MAX);
  });
});

describe("PULSE_DURATION_DEFAULT / PULSE_AMPLITUDE_DEFAULT", () => {
  it("PULSE_DURATION_DEFAULT is a positive CSS time string ending with 's'", () => {
    assert.ok(typeof PULSE_DURATION_DEFAULT === "string");
    assert.ok(PULSE_DURATION_DEFAULT.endsWith("s"));
    assert.ok(parseFloat(PULSE_DURATION_DEFAULT) > 0);
  });

  it("PULSE_AMPLITUDE_DEFAULT is a small positive fraction smaller than the opacity range", () => {
    assert.ok(PULSE_AMPLITUDE_DEFAULT > 0);
    assert.ok(PULSE_AMPLITUDE_DEFAULT < OPACITY_MAX - OPACITY_MIN);
  });
});

describe("DRAG_ONLY_TRANSITION", () => {
  it("is a positive CSS time string ending with 's'", () => {
    assert.ok(typeof DRAG_ONLY_TRANSITION === "string");
    assert.ok(DRAG_ONLY_TRANSITION.endsWith("s"));
    assert.ok(parseFloat(DRAG_ONLY_TRANSITION) > 0);
  });
});

describe("DRAG_REFRACTION_BOOST", () => {
  it("is a positive number", () => {
    assert.equal(typeof DRAG_REFRACTION_BOOST, "number");
    assert.ok(DRAG_REFRACTION_BOOST > 0);
  });

  it("boosting SCALE_MAX still clamps within filter bounds expectations", () => {
    // The boost is applied on top of a live scale value and then clamped by
    // clampScale() in inject-filter.js — verify it doesn't dwarf the range.
    assert.ok(DRAG_REFRACTION_BOOST < SCALE_MAX);
  });
});

describe("DRAG_RETURN_PRESETS", () => {
  it("has an entry for bouncy, smooth and snappy", () => {
    for (const key of ["bouncy", "smooth", "snappy"]) {
      assert.ok(key in DRAG_RETURN_PRESETS, `Missing preset: ${key}`);
    }
  });

  it("every preset has a cubic-bezier easing and a positive duration", () => {
    for (const [name, preset] of Object.entries(DRAG_RETURN_PRESETS)) {
      assert.ok(preset.easing.startsWith("cubic-bezier("), `${name}.easing should be a cubic-bezier()`);
      assert.ok(preset.duration.endsWith("s"), `${name}.duration should be a CSS time string`);
      assert.ok(parseFloat(preset.duration) > 0, `${name}.duration should be positive`);
    }
  });

  it("DRAG_RETURN_DEFAULT names a real preset", () => {
    assert.ok(DRAG_RETURN_DEFAULT in DRAG_RETURN_PRESETS);
  });

  it("'bouncy' is the only preset with an overshoot easing (a y-coordinate > 1)", () => {
    // In cubic-bezier(x1, y1, x2, y2), a y-coordinate above 1 is what
    // produces the overshoot/bounce past the target value; x-coordinates
    // are time and always stay within [0, 1].
    const overshootCount = Object.values(DRAG_RETURN_PRESETS).filter(p => {
      const [, y1, , y2] = p.easing.match(/-?[\d.]+/g).map(Number);
      return y1 > 1 || y2 > 1;
    }).length;
    assert.equal(overshootCount, 1);
  });
});

describe("FILTER_DEFAULTS", () => {
  it("has all required keys", () => {
    const keys = ["id", "baseFrequency", "numOctaves", "scale", "seed", "animate", "duration"];
    for (const key of keys) {
      assert.ok(key in FILTER_DEFAULTS, `Missing key: ${key}`);
    }
  });

  it("baseFrequency is a positive number below 1", () => {
    assert.ok(FILTER_DEFAULTS.baseFrequency > 0);
    assert.ok(FILTER_DEFAULTS.baseFrequency < 1);
  });

  it("scale is within [SCALE_MIN, SCALE_MAX]", () => {
    assert.ok(FILTER_DEFAULTS.scale >= SCALE_MIN);
    assert.ok(FILTER_DEFAULTS.scale <= SCALE_MAX);
  });

  it("numOctaves is a positive integer", () => {
    assert.ok(Number.isInteger(FILTER_DEFAULTS.numOctaves));
    assert.ok(FILTER_DEFAULTS.numOctaves > 0);
  });

  it("animate defaults to true", () => {
    assert.equal(FILTER_DEFAULTS.animate, true);
  });

  it("duration is a CSS time string ending with 's'", () => {
    assert.ok(typeof FILTER_DEFAULTS.duration === "string");
    assert.ok(FILTER_DEFAULTS.duration.endsWith("s"));
    assert.ok(parseFloat(FILTER_DEFAULTS.duration) > 0);
  });
});

describe("LIQUID_GLASS_LIMITS", () => {
  const keys = ["blur", "refraction", "saturate", "opacity", "dragSkew", "dragCornerPull"];

  it("defines every expected tunable", () => {
    for (const key of keys) assert.ok(key in LIQUID_GLASS_LIMITS, `missing ${key}`);
  });

  for (const key of keys) {
    it(`${key}: min < max, default within [min, max], step > 0`, () => {
      const { min, max, step, default: def } = LIQUID_GLASS_LIMITS[key];
      assert.ok(min < max, `${key}.min (${min}) should be < max (${max})`);
      assert.ok(step > 0, `${key}.step should be > 0`);
      assert.ok(def >= min && def <= max, `${key}.default (${def}) should be within [${min}, ${max}]`);
    });
  }

  it("opacity bounds are derived from OPACITY_MIN/MAX (percent)", () => {
    assert.equal(LIQUID_GLASS_LIMITS.opacity.min, Math.round(OPACITY_MIN * 100));
    assert.equal(LIQUID_GLASS_LIMITS.opacity.max, Math.round(OPACITY_MAX * 100));
  });

  it("refraction bounds match SCALE_MIN/SCALE_MAX", () => {
    assert.equal(LIQUID_GLASS_LIMITS.refraction.min, SCALE_MIN);
    assert.equal(LIQUID_GLASS_LIMITS.refraction.max, SCALE_MAX);
  });
});

describe("PRESETS / PRESET_DEFAULT", () => {
  it("PRESET_DEFAULT names an existing preset", () => {
    assert.ok(PRESET_DEFAULT in PRESETS);
  });

  it("every preset's values fall within LIQUID_GLASS_LIMITS", () => {
    for (const [name, values] of Object.entries(PRESETS)) {
      for (const [key, value] of Object.entries(values)) {
        const { min, max } = LIQUID_GLASS_LIMITS[key];
        assert.ok(
          value >= min && value <= max,
          `${name}.${key} (${value}) out of bounds [${min}, ${max}]`,
        );
      }
    }
  });

  it("presets keep opacity low (lighter glass, matching the old demo's look)", () => {
    for (const [name, { opacity }] of Object.entries(PRESETS)) {
      assert.ok(opacity <= 50, `${name}.opacity (${opacity}) expected to stay <= 50`);
    }
  });
});
