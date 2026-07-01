import React from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App.jsx";
// Imported as a module (not a <link> in index.html) so Vite resolves the
// relative path against this file's location instead of the dev server's
// URL space — a <link href="../src/core/liquid-glass.css"> in demo/index.html
// resolved to /src/core/liquid-glass.css relative to the served page (root),
// which doesn't exist under Vite's `root: "demo"` and silently fell back to
// index.html (0 CSS rules loaded) — the actual cause of every "glass effect
// doesn't render" symptom (empty Compare cards, invisible drag-only rest
// state, inert artifacts layer, missing frosted backdrop everywhere).
import "../../src/core/liquid-glass.css";

createRoot(document.getElementById("root")).render(<App />);
