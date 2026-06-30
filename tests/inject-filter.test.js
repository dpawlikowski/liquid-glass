import { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { Window } from "happy-dom";

function setupDOM() {
  const window = new Window({ url: "http://localhost/" });
  global.document = window.document;
  global.window = window;
  global.SVGFilterElement = window.SVGFilterElement;
  document.body.innerHTML = "";
  return window;
}

// Import must happen after DOM is wired; use dynamic import inside each test file.
// We re-import the module per test group by resetting module cache via separate describe contexts.

describe("injectLiquidGlassFilter", () => {
  let inject, update, motion;

  beforeEach(async () => {
    setupDOM();
    // Re-import every time to get a fresh module state (Node caches ESM but
    // the DOM globals are replaced, so the functions operate on the new document).
    const mod = await import(`../src/core/inject-filter.js?t=${Date.now()}`);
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

  it("creates a filter with the default id", () => {
    inject();
    const filter = document.getElementById("liquid-glass-filter");
    assert.ok(filter, "filter element exists");
    assert.equal(filter.tagName.toLowerCase(), "filter");
  });

  it("returns the filter element", () => {
    const result = inject();
    assert.ok(result, "return value is truthy");
    assert.equal(result.tagName.toLowerCase(), "filter");
  });

  it("clamps scale to 25 maximum", () => {
    inject({ scale: 999 });
    const disp = document.querySelector("feDisplacementMap");
    assert.equal(Number(disp.getAttribute("scale")), 25);
  });

  it("clamps scale to 0 minimum", () => {
    inject({ scale: -10 });
    const disp = document.querySelector("feDisplacementMap");
    assert.equal(Number(disp.getAttribute("scale")), 0);
  });

  it("respects a custom id", () => {
    inject({ id: "my-filter" });
    assert.ok(document.getElementById("my-filter"), "custom id filter exists");
    assert.equal(document.getElementById("liquid-glass-filter"), null);
  });

  it("does not create duplicate SVG hosts on second call", () => {
    inject();
    inject();
    const hosts = document.querySelectorAll(".liquid-glass-filter-root");
    assert.equal(hosts.length, 1);
  });

  it("applies custom baseFrequency to feTurbulence", () => {
    inject({ baseFrequency: 0.015 });
    const turb = document.querySelector("feTurbulence");
    assert.equal(Number(turb.getAttribute("baseFrequency")), 0.015);
  });

  it("adds <animate> child when animate:true (default)", () => {
    inject({ animate: true });
    const anim = document.querySelector("feTurbulence animate");
    assert.ok(anim, "animate element present");
  });

  it("skips <animate> child when animate:false", () => {
    inject({ animate: false });
    const anim = document.querySelector("feTurbulence animate");
    assert.equal(anim, null);
  });
});

describe("updateLiquidGlassFilter", () => {
  let inject, update;

  beforeEach(async () => {
    setupDOM();
    const mod = await import(`../src/core/inject-filter.js?t=${Date.now()}`);
    inject = mod.injectLiquidGlassFilter;
    update = mod.updateLiquidGlassFilter;
  });

  it("returns null when filter does not exist", () => {
    const result = update("nonexistent-filter", {});
    assert.equal(result, null);
  });

  it("updates displacement scale", () => {
    inject({ scale: 18 });
    update("liquid-glass-filter", { scale: 10 });
    const disp = document.querySelector("feDisplacementMap");
    assert.equal(Number(disp.getAttribute("scale")), 10);
  });

  it("clamps scale on update", () => {
    inject({ scale: 18 });
    update("liquid-glass-filter", { scale: 100 });
    const disp = document.querySelector("feDisplacementMap");
    assert.equal(Number(disp.getAttribute("scale")), 25);
  });

  it("updates baseFrequency", () => {
    inject({ baseFrequency: 0.008 });
    update("liquid-glass-filter", { baseFrequency: 0.02 });
    const turb = document.querySelector("feTurbulence");
    assert.equal(Number(turb.getAttribute("baseFrequency")), 0.02);
  });

  it("returns the filter element on success", () => {
    inject();
    const result = update("liquid-glass-filter", { scale: 12 });
    assert.ok(result);
    assert.equal(result.tagName.toLowerCase(), "filter");
  });
});

describe("setLiquidGlassMotion", () => {
  let inject, motion;

  beforeEach(async () => {
    setupDOM();
    const mod = await import(`../src/core/inject-filter.js?t=${Date.now()}`);
    inject = mod.injectLiquidGlassFilter;
    motion = mod.setLiquidGlassMotion;
  });

  it("returns null when filter does not exist", () => {
    const result = motion("nonexistent", false);
    assert.equal(result, null);
  });

  it("removes animate element when disabled", () => {
    inject({ animate: true });
    motion("liquid-glass-filter", false);
    assert.equal(document.querySelector("feTurbulence animate"), null);
  });

  it("adds animate element when enabled after being disabled", () => {
    inject({ animate: false });
    motion("liquid-glass-filter", true);
    assert.ok(document.querySelector("feTurbulence animate"));
  });

  it("does not duplicate animate when called enabled twice", () => {
    inject({ animate: true });
    motion("liquid-glass-filter", true);
    const anims = document.querySelectorAll("feTurbulence animate");
    assert.equal(anims.length, 1);
  });

  it("restores baseFrequency default when disabling motion", () => {
    inject({ animate: true, baseFrequency: 0.008 });
    motion("liquid-glass-filter", false);
    const turb = document.querySelector("feTurbulence");
    assert.equal(Number(turb.getAttribute("baseFrequency")), 0.008);
  });
});
