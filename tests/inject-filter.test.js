/**
 * Tests for inject-filter.js — the core SVG filter management module.
 *
 * Constants (DEFAULT_FILTER_ID, SCALE_MIN, SCALE_MAX) are imported from the
 * library's constants module so tests stay in sync with the source.
 */
import { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { Window } from "happy-dom";
import {
  DEFAULT_FILTER_ID,
  SCALE_MIN,
  SCALE_MAX,
  FILTER_DEFAULTS,
} from "../dist/core/constants.js";

function setupDOM() {
  const win = new Window({ url: "http://localhost/" });
  global.document         = win.document;
  global.window           = win;
  global.SVGFilterElement = win.SVGFilterElement;
  document.body.innerHTML = "";
  return win;
}

// Each describe block gets a fresh DOM + fresh module import so that the
// global `document` seen by inject-filter.js is the one set up in beforeEach.
async function loadModule() {
  return import(`../dist/core/inject-filter.js?t=${Date.now()}`);
}

describe("injectLiquidGlassFilter", () => {
  let inject, update, motion;

  beforeEach(async () => {
    setupDOM();
    const mod = await loadModule();
    inject = mod.injectLiquidGlassFilter;
    update = mod.updateLiquidGlassFilter;
    motion = mod.setLiquidGlassMotion;
  });

  it("injects an SVG host into document.body", () => {
    inject();
    const host = document.querySelector(".liquid-glass-filter-root");
    assert.ok(host, "SVG host element is present");
    assert.equal(host.tagName.toLowerCase(), "svg");
    assert.equal(host.getAttribute("aria-hidden"), "true");
    assert.equal(host.getAttribute("width"), "0");
    assert.equal(host.getAttribute("height"), "0");
  });

  it(`creates a filter with the default id "${DEFAULT_FILTER_ID}"`, () => {
    inject();
    const filter = document.getElementById(DEFAULT_FILTER_ID);
    assert.ok(filter, "filter element exists");
    assert.equal(filter.tagName.toLowerCase(), "filter");
  });

  it("returns the filter element", () => {
    const result = inject();
    assert.ok(result, "return value is truthy");
    assert.equal(result.tagName.toLowerCase(), "filter");
  });

  it(`clamps scale to SCALE_MAX (${SCALE_MAX})`, () => {
    inject({ scale: 999 });
    const disp = document.querySelector("feDisplacementMap");
    assert.equal(Number(disp.getAttribute("scale")), SCALE_MAX);
  });

  it(`clamps scale to SCALE_MIN (${SCALE_MIN})`, () => {
    inject({ scale: -10 });
    const disp = document.querySelector("feDisplacementMap");
    assert.equal(Number(disp.getAttribute("scale")), SCALE_MIN);
  });

  it("respects a custom id", () => {
    const CUSTOM_ID = "my-filter";
    inject({ id: CUSTOM_ID });
    assert.ok(document.getElementById(CUSTOM_ID), "custom id filter exists");
    assert.equal(document.getElementById(DEFAULT_FILTER_ID), null);
  });

  it("does not create duplicate SVG hosts on repeated calls", () => {
    inject();
    inject();
    const hosts = document.querySelectorAll(".liquid-glass-filter-root");
    assert.equal(hosts.length, 1);
  });

  it("applies custom baseFrequency to feTurbulence", () => {
    const freq = 0.015;
    inject({ baseFrequency: freq });
    const turb = document.querySelector("feTurbulence");
    assert.equal(Number(turb.getAttribute("baseFrequency")), freq);
  });

  it("adds <animate> when animate:true (default)", () => {
    inject({ animate: true });
    assert.ok(document.querySelector("feTurbulence animate"), "<animate> present");
  });

  it("omits <animate> when animate:false", () => {
    inject({ animate: false });
    assert.equal(document.querySelector("feTurbulence animate"), null);
  });

  it(`uses FILTER_DEFAULTS.baseFrequency (${FILTER_DEFAULTS.baseFrequency}) when no option given`, () => {
    inject();
    const turb = document.querySelector("feTurbulence");
    assert.equal(Number(turb.getAttribute("baseFrequency")), FILTER_DEFAULTS.baseFrequency);
  });

  it(`uses FILTER_DEFAULTS.scale (${FILTER_DEFAULTS.scale}) when no option given`, () => {
    inject();
    const disp = document.querySelector("feDisplacementMap");
    assert.equal(Number(disp.getAttribute("scale")), FILTER_DEFAULTS.scale);
  });
});

describe("updateLiquidGlassFilter", () => {
  let inject, update;

  beforeEach(async () => {
    setupDOM();
    const mod = await loadModule();
    inject = mod.injectLiquidGlassFilter;
    update = mod.updateLiquidGlassFilter;
  });

  it("returns null when filter does not exist", () => {
    assert.equal(update("nonexistent-filter", {}), null);
  });

  it("updates displacement scale", () => {
    inject({ scale: 18 });
    update(DEFAULT_FILTER_ID, { scale: 10 });
    const disp = document.querySelector("feDisplacementMap");
    assert.equal(Number(disp.getAttribute("scale")), 10);
  });

  it("clamps scale on update", () => {
    inject({ scale: 18 });
    update(DEFAULT_FILTER_ID, { scale: 100 });
    const disp = document.querySelector("feDisplacementMap");
    assert.equal(Number(disp.getAttribute("scale")), SCALE_MAX);
  });

  it("updates baseFrequency", () => {
    inject({ baseFrequency: 0.008 });
    update(DEFAULT_FILTER_ID, { baseFrequency: 0.02 });
    const turb = document.querySelector("feTurbulence");
    assert.equal(Number(turb.getAttribute("baseFrequency")), 0.02);
  });

  it("returns the filter element on success", () => {
    inject();
    const result = update(DEFAULT_FILTER_ID, { scale: 12 });
    assert.ok(result);
    assert.equal(result.tagName.toLowerCase(), "filter");
  });
});

describe("setLiquidGlassMotion", () => {
  let inject, motion;

  beforeEach(async () => {
    setupDOM();
    const mod = await loadModule();
    inject = mod.injectLiquidGlassFilter;
    motion = mod.setLiquidGlassMotion;
  });

  it("returns null when filter does not exist", () => {
    assert.equal(motion("nonexistent", false), null);
  });

  it("removes <animate> when disabled", () => {
    inject({ animate: true });
    motion(DEFAULT_FILTER_ID, false);
    assert.equal(document.querySelector("feTurbulence animate"), null);
  });

  it("adds <animate> when enabled after being disabled", () => {
    inject({ animate: false });
    motion(DEFAULT_FILTER_ID, true);
    assert.ok(document.querySelector("feTurbulence animate"));
  });

  it("does not create duplicate <animate> when called enabled twice", () => {
    inject({ animate: true });
    motion(DEFAULT_FILTER_ID, true);
    const anims = document.querySelectorAll("feTurbulence animate");
    assert.equal(anims.length, 1);
  });

  it("restores FILTER_DEFAULTS.baseFrequency when disabling motion", () => {
    inject({ animate: true, baseFrequency: FILTER_DEFAULTS.baseFrequency });
    motion(DEFAULT_FILTER_ID, false);
    const turb = document.querySelector("feTurbulence");
    assert.equal(
      Number(turb.getAttribute("baseFrequency")),
      FILTER_DEFAULTS.baseFrequency
    );
  });
});
