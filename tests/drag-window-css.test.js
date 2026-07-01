/**
 * Regression test for the "drag stretch doesn't do anything visible" bug.
 *
 * Root cause: GlassWindow.js declares a static `transform: skewX(...)
 * skewY(...) scale(...)` rule driven by --drag-* custom properties, AND an
 * `animation: kfWindowFloat ...` that also animates `transform`
 * (translateY, for the idle bobbing effect). `.is-dragging` used to only
 * pause that animation (`animation-play-state: paused`) — but a paused CSS
 * animation still owns the animated property over the static declaration,
 * so the drag skew/scale transform was computed correctly (see
 * drag-window-dom.test.js) but never actually painted; only the float
 * animation's frozen translateY did. Confirmed live in a browser: the
 * computed `transform` matrix stayed a pure translate regardless of drag
 * strength until this was fixed.
 *
 * This project has no full CSS-engine test environment (see
 * tests/css-cascade.test.js for the same constraint/approach), so this
 * reads the component source directly to guard the fix at the level that
 * actually caused the bug: `.is-dragging` must fully detach the animation
 * shorthand rather than merely pausing it.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rawSource = readFileSync(
  path.join(__dirname, "../demo/src/styled/GlassWindow.js"),
  "utf8",
);
// Strip /* */ comments before matching — this file's own comment on
// .is-dragging explains, in prose, why `animation-play-state: paused` is
// the wrong fix, which would otherwise trip the "must not reintroduce"
// check meant for actual CSS declarations.
const source = rawSource.replace(/\/\*[\s\S]*?\*\//g, "");

// Template-literal interpolations (`${zIndex.windowFront}`, etc.) contain
// their own closing brace, which a naive indexOf("}") would mistake for the
// end of the CSS rule — blank them out first so brace matching only sees
// the rule's actual braces.
function stripInterpolations(src) {
  return src.replace(/\$\{[^}]*\}/g, "X");
}

function extractRuleBody(src, selector) {
  const clean = stripInterpolations(src);
  const idx = clean.indexOf(selector);
  assert.ok(idx !== -1, `Could not find "${selector}" in GlassWindow.js`);
  const open = clean.indexOf("{", idx);
  const close = clean.indexOf("}", open);
  return clean.slice(open + 1, close);
}

describe("GlassWindow .is-dragging (root cause of the dead drag-stretch bug)", () => {
  const draggingBody = extractRuleBody(source, "&.is-dragging");

  it("fully detaches the animation shorthand instead of merely pausing it", () => {
    assert.ok(
      /animation\s*:\s*none/.test(draggingBody),
      ".is-dragging must set `animation: none` — a *paused* CSS animation targeting " +
        "`transform` still wins over the static skew/scale rule, so pausing alone " +
        "silently discards the drag distortion instead of just freezing it.",
    );
  });

  it("does not reintroduce animation-play-state as the dragging toggle", () => {
    assert.ok(
      !/animation-play-state/.test(draggingBody),
      "`animation-play-state: paused` on kfWindowFloat looks like the correct way to " +
        "suspend the idle float animation while dragging, but a paused animation still " +
        "owns the `transform` property over the base rule's skewX/skewY/scale — this is " +
        "exactly what made the drag squish invisible. Use `animation: none` instead.",
    );
  });

  it("the base rule still declares its transform from the --drag-* custom properties", () => {
    const baseIdx = source.indexOf("position: absolute;");
    const baseBody = source.slice(baseIdx, source.indexOf("&.is-dragging"));
    assert.ok(baseBody.includes("--drag-skew-x"));
    assert.ok(baseBody.includes("--drag-scale"));
    assert.ok(/transform\s*:/.test(baseBody));
  });

  it("kfWindowFloat (the animation that conflicted with the drag transform) still exists and targets transform", () => {
    const globalStyles = readFileSync(
      path.join(__dirname, "../demo/src/styled/GlobalStyles.js"),
      "utf8",
    );
    const floatIdx = globalStyles.indexOf("kfWindowFloat");
    assert.ok(floatIdx !== -1, "kfWindowFloat keyframes should still exist in GlobalStyles.js");
    const body = globalStyles.slice(floatIdx, floatIdx + 200);
    assert.ok(body.includes("transform"), "kfWindowFloat is expected to animate `transform` (translateY) — if it no longer does, this test (and the .is-dragging fix it guards) may be testing a scenario that can't recur.");
  });
});
