/**
 * Regression test for the "sliders do nothing" bug.
 *
 * Root cause: a custom property declared directly on `.liquid-glass` always
 * wins over a value inherited from `:root`, regardless of the :root rule's
 * specificity. The optical resting values (--lg-blur, --lg-saturate,
 * --lg-opacity, --lg-border-opacity) must live on `:root` so that consumers
 * (e.g. the demo's Blur/Saturation/Opacity sliders, which write to
 * document.documentElement) can actually override them. This test reads the
 * CSS source directly rather than computing styles, since the project has no
 * full browser/CSS-engine test environment — it guards the source-level
 * invariant that caused the bug, not just its symptom.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const css = readFileSync(path.join(__dirname, "../src/core/liquid-glass.css"), "utf8");

const SHADOW_PRONE_VARS = ["--lg-blur", "--lg-saturate", "--lg-opacity", "--lg-border-opacity"];

function extractRuleBody(source, selector) {
  const idx = source.indexOf(`${selector} {`);
  assert.ok(idx !== -1, `Could not find rule "${selector}" in liquid-glass.css`);
  const open = source.indexOf("{", idx);
  const close = source.indexOf("}", open);
  return source.slice(open + 1, close);
}

describe("CSS custom property cascade (root cause of the dead-slider bug)", () => {
  const rootBody = extractRuleBody(css, ":root");
  const baseBody = extractRuleBody(css, ".liquid-glass");

  it(":root declares the optical resting values as true inherited defaults", () => {
    for (const name of SHADOW_PRONE_VARS) {
      assert.ok(rootBody.includes(`${name}:`), `:root should declare ${name}`);
    }
  });

  it(".liquid-glass base rule does NOT re-declare them (which would shadow :root)", () => {
    for (const name of SHADOW_PRONE_VARS) {
      assert.ok(
        !baseBody.includes(`${name}:`),
        `.liquid-glass base rule must not declare ${name} directly — doing so silently ` +
          `discards any value a consumer sets on :root, since an element-level custom ` +
          `property declaration always wins over inheritance.`
      );
    }
  });

  it("preset modifier classes (--subtle/--vivid/--vision) no longer hardcode optical values either", () => {
    for (const preset of ["--subtle", "--vivid", "--vision"]) {
      const body = extractRuleBody(css, `.liquid-glass${preset}`);
      for (const name of ["--lg-blur", "--lg-saturate", "--lg-opacity"]) {
        assert.ok(
          !body.includes(`${name}:`),
          `.liquid-glass${preset} must not declare ${name} — presets are shape-only ` +
            `variants so the shared optical sliders keep working regardless of preset.`
        );
      }
    }
  });
});
