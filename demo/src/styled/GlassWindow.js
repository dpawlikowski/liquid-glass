import styled from "styled-components";
import { kfWindowEnter, kfWindowFloat } from "./GlobalStyles.js";
import { color, zIndex, timing } from "./theme.js";

export const GlassWindow = styled.div.attrs(({ $floatDelay = "0s", $enterDelay = "0ms", className = "" }) => ({
  className: ["glass-window", className].filter(Boolean).join(" "),
  style: {
    "--float-delay": $floatDelay,
    "--enter-delay": $enterDelay,
  },
}))`
  position: absolute;
  cursor: grab;
  touch-action: none;
  user-select: none;
  z-index: ${zIndex.window};

  --drag-skew-x: 0deg;
  --drag-skew-y: 0deg;
  --drag-scale:  1;

  transform:
    skewX(var(--drag-skew-x))
    skewY(var(--drag-skew-y))
    scale(var(--drag-scale));

  transition:
    transform 0.5s ${timing.spring},
    opacity   0.35s ${timing.ease},
    box-shadow 0.25s ${timing.ease};

  animation:
    ${kfWindowEnter} 0.55s ${timing.spring} var(--enter-delay, 0ms) both,
    ${kfWindowFloat} 5s ${timing.ease} var(--float-delay, 0s) infinite;

  &.is-dragging {
    transition: none;
    cursor: grabbing;
    z-index: ${zIndex.windowFront};
    animation-play-state: running, paused;
    box-shadow: 0 40px 100px rgb(0 0 0 / 0.38), 0 0 0 1px rgb(${color.white} / 0.2) !important;
  }

  &.is-hidden {
    opacity: 0;
    pointer-events: none;
    transform: scale(0.88);
    animation-play-state: paused, paused;
  }

  &.no-float {
    animation-play-state: running, paused;
  }

  .ripple {
    position: absolute;
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: rgb(${color.white} / 0.45);
    transform: translate(-50%, -50%) scale(0);
    pointer-events: none;
    animation: ripple-out 0.65s ease-out forwards;
    z-index: 10;

    @keyframes ripple-out {
      to {
        transform: translate(-50%, -50%) scale(30);
        opacity: 0;
      }
    }
  }
`;

export const HeroWindow = styled(GlassWindow)`
  top: clamp(60px, 12vh, 120px);
  left: clamp(18px, 8vw, 100px);
  width: min(420px, calc(100vw - 36px));
  padding: clamp(24px, 4vw, 42px);

  @media (max-width: 760px) {
    top: 16px;
    left: 18px;
    width: calc(100vw - 36px);
    padding: 22px;
  }
`;

export const PlayerWindow = styled(GlassWindow)`
  top: clamp(60px, 10vh, 100px);
  right: clamp(18px, 6vw, 80px);
  width: min(300px, calc(100vw - 36px));
  padding: 24px;

  @media (max-width: 760px) {
    top: auto;
    right: auto;
    bottom: 200px;
    left: 18px;
    width: calc(100vw - 36px);
  }
`;

export const ClockWindow = styled(GlassWindow)`
  bottom: clamp(180px, 28vh, 260px);
  left: clamp(18px, 8vw, 100px);
  width: min(230px, calc(100vw - 36px));
  padding: 24px;
  text-align: center;

  @media (max-width: 760px) {
    bottom: auto;
    top: 300px;
    right: 18px;
    left: auto;
    width: min(200px, calc(100vw - 36px));
  }
`;

export const NotifWindow = styled(GlassWindow)`
  bottom: clamp(180px, 26vh, 240px);
  right: clamp(18px, 6vw, 80px);
  width: min(300px, calc(100vw - 36px));
  padding: 20px;

  @media (max-width: 760px) {
    display: none;
  }
`;

export const Eyebrow = styled.p`
  margin: 0 0 12px;
  font-size: 0.78rem;
  font-weight: 800;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: rgb(${color.ink} / 0.64);
`;

export const Lead = styled.p`
  max-width: 31ch;
  margin: 20px 0 0;
  font-size: clamp(0.95rem, 2vw, 1.1rem);
  line-height: 1.55;
  color: rgb(${color.ink} / 0.68);
`;

export const Badge = styled.span`
  padding: 4px 10px;
  border: 1px solid rgb(${color.ink} / 0.18);
  border-radius: 100px;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  background: rgb(${color.white} / 0.32);
  color: rgb(${color.ink} / 0.72);
`;
