/**
 * Component-level test for the `LiquidGlass` React wrapper — previously the
 * only tested layers were the vanilla filter/CSS/math utilities; the React
 * props themselves (intensity/transparency/activateOn class mapping,
 * refractive toggle, opacity clamping, pulse vars, filter injection dedup)
 * had no coverage at all.
 *
 * LiquidGlass.js is authored with React.createElement (no JSX), so it can be
 * rendered directly under this project's plain `node --test` runner.
 */
import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { Window } from "happy-dom";
import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { LiquidGlass } from "../dist/react/LiquidGlass.js";
import { OPACITY_MIN, OPACITY_MAX } from "../dist/core/constants.js";

let win;

beforeEach(() => {
  win = new Window({ url: "http://localhost/" });
  global.window = win;
  global.document = win.document;
  global.IS_REACT_ACT_ENVIRONMENT = true;
});

afterEach(() => {
  delete global.window;
  delete global.document;
  delete global.IS_REACT_ACT_ENVIRONMENT;
});

function render(element) {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const root = createRoot(container);
  act(() => root.render(element));
  return container;
}

describe("LiquidGlass (React component)", () => {
  it("applies the base class plus an intensity modifier class by default", () => {
    const el = render(React.createElement(LiquidGlass, null, "hi"));
    const root = el.firstChild;
    assert.ok(root.classList.contains("liquid-glass"));
    assert.ok(root.classList.contains("liquid-glass--vivid"));
  });

  it("omits the refraction span and adds --simple when refractive is false", () => {
    const el = render(React.createElement(LiquidGlass, { refractive: false }, "hi"));
    const root = el.firstChild;
    assert.ok(root.classList.contains("liquid-glass--simple"));
    assert.equal(root.querySelector(".liquid-glass__refraction"), null);
  });

  it("renders the refraction span when refractive is true (default)", () => {
    const el = render(React.createElement(LiquidGlass, null, "hi"));
    assert.ok(el.firstChild.querySelector(".liquid-glass__refraction"));
  });

  it("adds liquid-glass--drag-only when activateOn is 'drag'", () => {
    const el = render(React.createElement(LiquidGlass, { activateOn: "drag" }, "hi"));
    assert.ok(el.firstChild.classList.contains("liquid-glass--drag-only"));
  });

  it("renders no extra class for the default 'static' transparency", () => {
    const el = render(React.createElement(LiquidGlass, null, "hi"));
    assert.ok(!el.firstChild.className.includes("liquid-glass--static"));
  });

  it("adds a liquid-glass--pulse-* class for non-static transparency", () => {
    const el = render(React.createElement(LiquidGlass, { transparency: "pulse-vivid" }, "hi"));
    assert.ok(el.firstChild.classList.contains("liquid-glass--pulse-vivid"));
  });

  it("clamps an out-of-range opacity prop to OPACITY_MIN/OPACITY_MAX", () => {
    const tooLow = render(React.createElement(LiquidGlass, { opacity: -5 }, "hi"));
    assert.equal(tooLow.firstChild.style.getPropertyValue("--lg-opacity"), String(OPACITY_MIN));

    const tooHigh = render(React.createElement(LiquidGlass, { opacity: 99 }, "hi"));
    assert.equal(tooHigh.firstChild.style.getPropertyValue("--lg-opacity"), String(OPACITY_MAX));
  });

  it("does not set --lg-opacity when the opacity prop is omitted", () => {
    const el = render(React.createElement(LiquidGlass, null, "hi"));
    assert.equal(el.firstChild.style.getPropertyValue("--lg-opacity"), "");
  });

  it("writes pulseAmplitude/pulseDuration to their CSS custom properties", () => {
    const el = render(
      React.createElement(LiquidGlass, { pulseAmplitude: 0.3, pulseDuration: "3s" }, "hi"),
    );
    assert.equal(el.firstChild.style.getPropertyValue("--lg-pulse-amplitude"), "0.3");
    assert.equal(el.firstChild.style.getPropertyValue("--lg-pulse-duration"), "3s");
  });

  it("points --lg-filter at the given filterId", () => {
    const el = render(React.createElement(LiquidGlass, { filterId: "my-filter" }, "hi"));
    assert.equal(el.firstChild.style.getPropertyValue("--lg-filter"), 'url("#my-filter")');
  });

  it("injects the SVG filter once and dedupes across remounts of the same filterId", () => {
    render(React.createElement(LiquidGlass, { filterId: "dedup-test" }, "hi"));
    assert.equal(document.querySelectorAll("#dedup-test").length, 1);

    render(React.createElement(LiquidGlass, { filterId: "dedup-test" }, "hi"));
    assert.equal(document.querySelectorAll("#dedup-test").length, 1);
  });

  it("renders as a custom element type via the `as` prop", () => {
    const el = render(React.createElement(LiquidGlass, { as: "section" }, "hi"));
    assert.equal(el.firstChild.tagName.toLowerCase(), "section");
  });
});
