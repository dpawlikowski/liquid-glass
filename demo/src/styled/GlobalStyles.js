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

  /* Glass artifacts — more pronounced chromatic fringes + light caustics */
  body.glass-artifacts .liquid-glass {
    --lg-edge-red: rgb(255 86 116 / 0.72);
    --lg-edge-cyan: rgb(54 226 255 / 0.66);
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
      ) !important;
    mix-blend-mode: screen !important;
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
