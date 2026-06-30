import fs from "node:fs";

const requiredFiles = [
  "LICENSE",
  "README.md",
  "src/index.d.ts",
  "src/core/liquid-glass.css",
  "src/core/inject-filter.js",
  "src/index.js",
  "src/react/LiquidGlass.d.ts",
  "demo/index.html",
  "demo/src/main.js"
];

for (const file of requiredFiles) {
  if (!fs.existsSync(file)) {
    throw new Error(`Missing required file: ${file}`);
  }
}

const css = fs.readFileSync("src/core/liquid-glass.css", "utf8");
const demo = fs.readFileSync("demo/index.html", "utf8");
const packageJson = JSON.parse(fs.readFileSync("package.json", "utf8"));
const entry = fs.readFileSync("src/index.js", "utf8");

if (!css.includes(".liquid-glass")) {
  throw new Error("Core CSS does not define .liquid-glass");
}

if (!demo.includes("liquid-glass__refraction")) {
  throw new Error("Demo does not include the refractive layer");
}

if (!demo.includes("id=\"compare\"")) {
  throw new Error("Demo does not expose the comparison control");
}

if (!entry.includes("setLiquidGlassMotion")) {
  throw new Error("Public entry does not export setLiquidGlassMotion");
}

if (!packageJson.exports?.["."]?.types) {
  throw new Error("Package root export is missing TypeScript types");
}

console.log("Smoke check passed.");
