/**
 * Regression guard for "the demo's core stylesheet wasn't loading at all"
 * (CHANGELOG "Unreleased" > Fixed): a `<link>` to liquid-glass.css in
 * demo/index.html resolves against the *served page's URL*, not this file's
 * location on disk — under Vite's `root: "demo"` that 404s and silently
 * loads zero CSS rules. The fix is importing the stylesheet as a JS module
 * in demo/src/main.jsx, which Vite resolves against the importing file
 * instead. Nothing prevents someone from "simplifying" this back to a
 * <link> tag later, so this guards the fix at the source level.
 */
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const indexHtml = readFileSync(path.join(__dirname, "../demo/index.html"), "utf8");
const mainJsx = readFileSync(path.join(__dirname, "../demo/src/main.jsx"), "utf8");

describe("liquid-glass.css must load via JS import, not a <link> tag", () => {
  it("demo/index.html has no <link> referencing liquid-glass.css", () => {
    assert.ok(
      !/<link[^>]*liquid-glass\.css/.test(indexHtml),
      "demo/index.html must not link liquid-glass.css directly — that path resolves " +
        "against the served page's URL, not the file's location on disk, and 404s " +
        "under Vite's `root: \"demo\"` config",
    );
  });

  it("demo/src/main.jsx imports liquid-glass.css as a module", () => {
    assert.ok(
      /import\s+["'][^"']*core\/liquid-glass\.css["']/.test(mainJsx),
      "demo/src/main.jsx must import ../../src/core/liquid-glass.css as a module so " +
        "Vite resolves it relative to this file instead of the server root",
    );
  });
});
