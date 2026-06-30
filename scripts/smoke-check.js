/**
 * Smoke check — verifies the package structure and public API surface.
 * Run with: node scripts/smoke-check.js
 */
import fs from "node:fs";

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

/* ── Required files ─────────────────────────────────────────────── */

const REQUIRED_FILES = [
  "LICENSE",
  "README.md",
  "CHANGELOG.md",
  // Library source
  "src/index.js",
  "src/index.d.ts",
  "src/core/constants.js",
  "src/core/inject-filter.js",
  "src/core/liquid-glass.css",
  // React binding
  "src/react/LiquidGlass.js",
  "src/react/LiquidGlass.d.ts",
  // Demo entry
  "demo/index.html",
  "demo/src/main.jsx",
  // Demo components
  "demo/src/App.jsx",
  "demo/src/windows.config.js",
  "demo/src/utils/dragMath.js",
];

for (const file of REQUIRED_FILES) {
  assert(fs.existsSync(file), `Missing required file: ${file}`);
}

/* ── Public API surface ─────────────────────────────────────────── */

const entry   = fs.readFileSync("src/index.js",    "utf8");
const types   = fs.readFileSync("src/index.d.ts",  "utf8");
const pkg     = JSON.parse(fs.readFileSync("package.json", "utf8"));

const REQUIRED_EXPORTS = [
  "injectLiquidGlassFilter",
  "updateLiquidGlassFilter",
  "setLiquidGlassMotion",
  "filterDefaults",
  "SCALE_MIN",
  "SCALE_MAX",
];

for (const name of REQUIRED_EXPORTS) {
  assert(entry.includes(name), `src/index.js does not export "${name}"`);
  assert(types.includes(name), `src/index.d.ts does not declare "${name}"`);
}

/* ── CSS surface ────────────────────────────────────────────────── */

const css = fs.readFileSync("src/core/liquid-glass.css", "utf8");

const REQUIRED_CSS_SELECTORS = [
  ".liquid-glass",
  ".liquid-glass__refraction",
  ".liquid-glass__content",
  ".liquid-glass--subtle",
  ".liquid-glass--vivid",
  ".liquid-glass--vision",
  "--lg-blur",
  "--lg-saturate",
  "--lg-opacity",
  "--lg-scene-background",
];

for (const selector of REQUIRED_CSS_SELECTORS) {
  assert(css.includes(selector), `liquid-glass.css missing: "${selector}"`);
}

/* ── Package exports ────────────────────────────────────────────── */

assert(pkg.exports?.["."]?.import, "package.json missing root import export");
assert(pkg.exports?.["."]?.types,  "package.json missing root types export");
assert(pkg.exports?.["./css"],     "package.json missing ./css export");
assert(pkg.exports?.["./react"]?.import, "package.json missing ./react import export");

/* ── Demo integrity ─────────────────────────────────────────────── */

const demoHtml = fs.readFileSync("demo/index.html", "utf8");
assert(demoHtml.includes('id="root"'), "demo/index.html missing React root element");
assert(demoHtml.includes("main.jsx"),  "demo/index.html must reference main.jsx");

const demoApp = fs.readFileSync("demo/src/App.jsx", "utf8");
assert(demoApp.includes("filterDefaults"), "App.jsx must use filterDefaults from the library");
assert(demoApp.includes("WINDOWS"),        "App.jsx must derive windows from WINDOWS config");

/* ── Constants consistency ──────────────────────────────────────── */

const constants = fs.readFileSync("src/core/constants.js", "utf8");
assert(constants.includes("SCALE_MIN"), "constants.js must export SCALE_MIN");
assert(constants.includes("SCALE_MAX"), "constants.js must export SCALE_MAX");
assert(constants.includes("FILTER_DEFAULTS"), "constants.js must export FILTER_DEFAULTS");

/* ── dragMath consistency ───────────────────────────────────────── */

const dragMath = fs.readFileSync("demo/src/utils/dragMath.js", "utf8");
assert(dragMath.includes("DRAG_BOUNDARY_MARGIN"), "dragMath.js must export DRAG_BOUNDARY_MARGIN");
assert(dragMath.includes("clampPosition"),        "dragMath.js must export clampPosition");

console.log(`\n✓ Smoke check passed — ${REQUIRED_FILES.length} files, ${REQUIRED_EXPORTS.length} exports, ${REQUIRED_CSS_SELECTORS.length} CSS selectors verified.\n`);
