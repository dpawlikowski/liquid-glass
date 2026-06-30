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
} from "../src/core/constants.js";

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
