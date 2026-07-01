import { createGlobalStyle, keyframes } from "styled-components";
import { color, font } from "./theme.js";

/* ── Keyframes shared across the app ───────────────────────────────── */
export const kfWindowEnter = keyframes`
  from { opacity: 0; transform: translateY(24px) scale(0.94); }
  to   { opacity: 1; transform: translateY(0)     scale(1);   }
`;

export const kfWindowFloat = keyframes`
  0%, 100% { transform: translateY(0px);  }
  50%       { transform: translateY(-8px); }
`;

export const kfOrbFloat = keyframes`
  0%, 100% { transform: translate(0,     0)   scale(1);    }
  33%       { transform: translate(30px, -20px) scale(1.1); }
  66%       { transform: translate(-20px, 15px) scale(0.95); }
`;

export const kfBarWave = keyframes`
  0%, 100% { height: 4px;  }
  50%       { height: 22px; }
`;

export const kfSpin = keyframes`
  to { transform: rotate(360deg); }
`;

export const kfRipple = keyframes`
  to {
    transform: translate(-50%, -50%) scale(30);
    opacity: 0;
  }
`;

export const kfNotifEnter = keyframes`
  from { opacity: 0; transform: translateX(-12px); }
  to   { opacity: 1; transform: translateX(0);     }
`;

/* ── Global styles ──────────────────────────────────────────────────── */
export const GlobalStyles = createGlobalStyle`
  *, *::before, *::after { box-sizing: border-box; }

  :root {
    color-scheme: light;
    font-family: ${font.sans};
  }

  body {
    min-width: 320px;
    min-height: 100vh;
    margin: 0;
    color: rgb(${color.ink});
    background: ${color.inkHex};
    overflow: hidden;
  }

  button, input, select { font: inherit; }

  /* Glass artifacts — more pronounced chromatic fringes, drifting caustics,
     and a sweeping specular highlight that reads as a sun reflection
     glinting across the surface as it passes. The highlight is a 5th
     background layer with its own (much larger) travel distance, so it
     needs its own keyframe rather than reusing lg-caustic-drift — animating
     the same property (background-position) with two separate animations on
     one element doesn't compose, the later one just wins outright. */
  body.glass-artifacts .liquid-glass {
    --lg-edge-red: rgb(255 86 116 / 0.72);
    --lg-edge-cyan: rgb(54 226 255 / 0.66);
  }

  @keyframes lg-artifacts-sweep {
    0%   { background-position: 18% 28%, 78% 18%, 50% 80%, 0 0, -130% -70%; }
    50%  { background-position: 24% 22%, 72% 26%, 46% 74%, 0 0,  130%  70%; }
    100% { background-position: 18% 28%, 78% 18%, 50% 80%, 0 0, -130% -70%; }
  }

  body.glass-artifacts .liquid-glass::after {
    background:
      radial-gradient(ellipse at 18% 28%, rgb(255 255 255 / 0.28) 0%, transparent 42%),
      radial-gradient(ellipse at 78% 18%, rgb(255 220 80  / 0.16) 0%, transparent 38%),
      radial-gradient(ellipse at 50% 80%, rgb(130 80  255 / 0.12) 0%, transparent 35%),
      linear-gradient(
        130deg,
        rgb(255 86 116 / 0.10) 0%,
        rgb(255 200 80  / 0.08) 30%,
        rgb(54 226 255  / 0.12) 55%,
        rgb(80 255 160  / 0.06) 75%,
        transparent 100%
      ),
      /* Sun-glint streak — a bright, narrow diagonal band on a much larger
         background-size than the element, so most of its travel is spent
         off-canvas and the visible pass reads as a single quick glint
         rather than a constant diagonal stripe sitting on the glass. */
      linear-gradient(
        115deg,
        transparent 38%,
        rgb(255 255 255 / 0.95) 49%,
        rgb(255 244 214 / 0.7) 53%,
        transparent 62%
      ) !important;
    background-size: auto, auto, auto, auto, 180% 180% !important;
    background-repeat: no-repeat !important;
    mix-blend-mode: screen !important;
    animation: lg-artifacts-sweep 4.5s ease-in-out infinite !important;
  }

  /* Transparency mode — body-level toggle so the control panel can switch
     every window's pulse variant without threading a prop through each
     window component (mirrors the .glass-artifacts pattern above). */
  body.lg-pulse-subtle .glass-window.liquid-glass {
    --lg-opacity-base: var(--lg-opacity);
    --lg-pulse-amplitude: 0.1;
    --lg-pulse-duration: 8s;
    animation: lg-opacity-pulse var(--lg-pulse-duration) ease-in-out infinite;
  }

  body.lg-pulse-vivid .glass-window.liquid-glass {
    --lg-opacity-base: var(--lg-opacity);
    --lg-pulse-amplitude: 0.24;
    --lg-pulse-duration: 4s;
    animation: lg-opacity-pulse var(--lg-pulse-duration) ease-in-out infinite;
  }

  /* Drag-only activation — collapses every window's glass to flat at rest,
     restoring it only while .is-dragging is present. */
  body.lg-drag-only .glass-window.liquid-glass {
    --lg-blur: 0px;
    --lg-saturate: 100%;
    --lg-opacity: 0.08;
  }

  body.lg-drag-only .glass-window.liquid-glass .liquid-glass__refraction {
    opacity: 0;
    transition: opacity 0.25s ease;
  }

  body.lg-drag-only .glass-window.liquid-glass.is-dragging {
    --lg-blur: var(--lg-blur-active, 8px);
    --lg-saturate: var(--lg-saturate-active, 180%);
    --lg-opacity: var(--lg-opacity-active, 0.58);
  }

  body.lg-drag-only .glass-window.liquid-glass.is-dragging .liquid-glass__refraction {
    opacity: 0.72;
  }

  /* Float animation pause */
  body.no-float .glass-window {
    animation-play-state: running, paused !important;
  }

  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation: none !important;
      transition: none !important;
    }
  }
`;
