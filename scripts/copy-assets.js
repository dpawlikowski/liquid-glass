// Copies the static CSS/SVG assets into dist/ alongside the compiled JS, so the
// package's `./css` and `./filter.svg` export subpaths resolve from the build
// output. tsc only emits .js/.d.ts, not these hand-authored assets.
import { copyFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = join(dirname(fileURLToPath(import.meta.url)), "..");

/** Assets to copy, as [source, destination] paths relative to the project root. */
const ASSETS = [
  ["src/core/liquid-glass.css", "dist/core/liquid-glass.css"],
  ["src/core/liquid-glass.svg", "dist/core/liquid-glass.svg"],
];

for (const [from, to] of ASSETS) {
  const destination = join(projectRoot, to);
  mkdirSync(dirname(destination), { recursive: true });
  copyFileSync(join(projectRoot, from), destination);
  console.log(`copied ${from} -> ${to}`);
}
