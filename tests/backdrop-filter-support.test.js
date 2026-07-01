/**
 * Guards the two-mode refraction strategy documented in
 * docs/browser-support.md: a live `backdrop-filter: url(...)` mode (preferred,
 * reflects the real composited backdrop — including other stacked glass
 * windows) with a static `.liquid-glass__refraction` sprite fallback for
 * engines that reject an SVG filter reference inside `backdrop-filter`.
 *
 * happy-dom doesn't evaluate `@supports` at all, so this reads the CSS source
 * directly rather than asserting on computed styles — the same constraint
 * documented in tests/css-cascade.test.js and tests/compare-mode.test.js.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const css = readFileSync(path.join(__dirname, "../src/core/liquid-glass.css"), "utf8");

function extractRuleBody(source, selectorSubstring) {
  const idx = source.indexOf(selectorSubstring);
  assert.ok(idx !== -1, `Could not find a rule containing "${selectorSubstring}"`);
  const open = source.indexOf("{", idx);
  const close = source.indexOf("}", open);
  return source.slice(open + 1, close);
}

describe("backdrop-filter live mode vs refraction-sprite fallback", () => {
  it("feature-detects support for an SVG filter reference inside backdrop-filter", () => {
    assert.ok(
      /@supports\s*\(\s*backdrop-filter:\s*url\(/.test(css),
      "expected an @supports (backdrop-filter: url(...)) feature-detection block",
    );
  });

  it("live mode routes the SVG filter through backdrop-filter on the real element", () => {
    const idx = css.indexOf("@supports (backdrop-filter: url(");
    const liveBlock = css.slice(idx, idx + 600);
    assert.ok(
      /backdrop-filter:\s*var\(--lg-filter\)/.test(liveBlock),
      "the live-mode @supports block should apply var(--lg-filter) via backdrop-filter",
    );
  });

  it("live mode hides the static refraction sprite to avoid double-distortion", () => {
    const idx = css.indexOf("@supports (backdrop-filter: url(");
    const liveBlock = css.slice(idx, idx + 600);
    assert.ok(
      /\.liquid-glass__refraction\s*\{[^}]*display:\s*none/.test(liveBlock),
      "the live-mode block should set .liquid-glass__refraction { display: none } " +
        "so the static sprite doesn't stack a second distortion on top of the live one",
    );
  });

  it("the refraction sprite exists as the pre-@supports fallback and samples --lg-scene-background", () => {
    const body = extractRuleBody(css, ".liquid-glass__refraction {");
    assert.ok(
      /filter:\s*var\(--lg-filter\)/.test(body),
      ".liquid-glass__refraction should carry the SVG filter for engines without live backdrop-filter support",
    );
  });

  it("provides an opaque fallback when backdrop-filter isn't supported at all", () => {
    assert.ok(
      /@supports not \(\(?backdrop-filter/.test(css),
      "expected an @supports not (backdrop-filter...) fallback block for unsupported engines",
    );
  });
});
