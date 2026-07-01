/**
 * Regression test for the "Flat glass and Liquid glass barely differ" bug.
 *
 * Root cause: the "Flat glass" comparison card set an inline
 * `style={{ filter: "none" }}`, but the actual refraction source is
 * `backdrop-filter` (set via `.liquid-glass:not(.liquid-glass--simple)` in
 * liquid-glass.css, which always includes the SVG filter reference
 * regardless of the plain `filter` property). `filter` and `backdrop-filter`
 * are different CSS properties — the inline style did nothing relevant, so
 * both comparison cards refracted identically.
 *
 * This project has no full CSS-engine test environment (see
 * tests/css-cascade.test.js for the same constraint), so this reads
 * App.jsx's source directly to guard the fix: the flat card must override
 * `backdrop-filter` itself, not the unrelated `filter` property.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rawSource = readFileSync(path.join(__dirname, "../demo/src/App.jsx"), "utf8");
// Strip //-comments before matching so a comment merely *describing* the old
// bug's code shape (as this file's own source does, for context) doesn't
// trip the regression check meant for actual code.
const source = rawSource.replace(/\/\/.*$/gm, "");

describe("Compare mode — Flat glass card must be genuinely flat", () => {
  it("does not rely on the plain `filter` CSS property to disable refraction", () => {
    // The old bug's exact shape: `style={{ filter: "none" }}` on the flat
    // comparison card. `filter` never controlled the SVG refraction here —
    // `backdrop-filter` does — so this inline style was a no-op.
    assert.ok(
      !/style=\{\{\s*filter:\s*["']none["']\s*\}\}/.test(source),
      'App.jsx must not use `style={{ filter: "none" }}` to try to flatten a glass card — ' +
        "`filter` is not the property that carries the SVG refraction (`backdrop-filter` is), " +
        "so this silently does nothing and the card keeps refracting identically to the " +
        '"liquid" one.',
    );
  });

  it("overrides backdrop-filter directly to omit the SVG filter reference", () => {
    const flatIdx = source.indexOf("FlatCmpItem = styled(CmpItem)");
    assert.ok(flatIdx !== -1, "expected a FlatCmpItem styled component overriding the flat card's look");
    const body = source.slice(flatIdx, source.indexOf("`;", flatIdx));
    assert.ok(
      /backdrop-filter\s*:/.test(body),
      "FlatCmpItem must override backdrop-filter directly (the property that actually " +
        "carries the SVG refraction), not rely on the unrelated `filter` property",
    );
    assert.ok(
      !body.includes("--lg-filter") && !body.includes("var(--lg-filter"),
      "FlatCmpItem's backdrop-filter override must omit the --lg-filter reference — " +
        "including it would still refract the backdrop despite the 'flat' label",
    );
  });

  it("FlatCmpItem is actually used for the 'Flat glass' card", () => {
    assert.ok(
      /<FlatCmpItem[^>]*>[\s\S]{0,120}Flat glass/.test(source),
      "the 'Flat glass' comparison card should render as <FlatCmpItem>",
    );
  });
});
