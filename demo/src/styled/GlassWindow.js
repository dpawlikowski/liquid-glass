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
  --drag-radius-lead:  0px;
  --drag-radius-trail: 0px;
  --drag-origin-x: 50%;
  --drag-origin-y: 50%;

  /* Pivoting around the grab point (set by useDrag.js on pointerdown)
     instead of the element's fixed center keeps the squish localized to
     where the pointer actually is — grabbing a corner and skewing around
     the center is what made the window look like it collapsed into a
     trapezoid. */
  transform-origin: var(--drag-origin-x) var(--drag-origin-y);

  transform:
    skewX(var(--drag-skew-x))
    skewY(var(--drag-skew-y))
    scale(var(--drag-scale));

  /* Asymmetric corner radius — leading corners (direction of travel) pull
     tighter, trailing corners loosen — layered on top of the uniform
     skew/scale squish above for a less rigid, more "liquid" silhouette. */
  border-radius:
    calc(var(--lg-radius, 24px) + var(--drag-radius-lead))
    calc(var(--lg-radius, 24px) + var(--drag-radius-trail))
    calc(var(--lg-radius, 24px) + var(--drag-radius-trail))
    calc(var(--lg-radius, 24px) + var(--drag-radius-lead));
  /* Return-from-drag feel is configurable (Control Panel "Drag return"):
     --drag-return-duration/--drag-return-easing default to the original
     bouncy spring but can be swapped for a smooth or snappy critically-
     damped curve without touching this component. */
  transition:
    transform var(--drag-return-duration, 0.5s) var(--drag-return-easing, ${timing.spring}),
    opacity   0.35s ${timing.ease},
    box-shadow 0.25s ${timing.ease},
    border-radius var(--drag-return-duration, 0.4s) var(--drag-return-easing, cubic-bezier(0.34, 1.56, 0.64, 1));

  animation:
    ${kfWindowEnter} 0.55s ${timing.spring} var(--enter-delay, 0ms) both,
    ${kfWindowFloat} 5s ${timing.ease} var(--float-delay, 0s) infinite;

  &.is-dragging {
    transition: none;
    cursor: grabbing;
    z-index: ${zIndex.windowFront};
    /* kfWindowFloat animates the transform property (translateY) — even
       paused, a running CSS animation keeps owning that property over the
       static declaration above, so the drag skew/scale transform never
       actually painted; only the float's frozen translateY did.
       animation-play-state: paused alone can't fix this, since it still
       leaves the animation in control of the property. Dropping the
       animation shorthand entirely hands transform back to the static
       skewX/skewY/scale rule for the duration of the drag. kfWindowEnter
       has long since finished by the time anyone can drag, so losing its
       both-held end frame here is a no-op. */
    animation: none;
    box-shadow: 0 40px 100px rgb(0 0 0 / 0.38), 0 0 0 1px rgb(${color.white} / 0.2) !important;
  }

  &.is-hidden {
    /* Force the liquid distortion back to neutral (transition: none — no
       spring-back needed, it's invisible anyway) so a window toggled off
       mid-drag can never reappear pre-skewed: setPointerCapture keeps
       routing pointer events to this element even while hidden, so without
       this reset a dropped pointerup while hidden would otherwise leave it
       visually "stuck" in the liquid state the instant it's shown again. */
    --drag-skew-x: 0deg;
    --drag-skew-y: 0deg;
    --drag-scale: 1;
    --drag-radius-lead: 0px;
    --drag-radius-trail: 0px;
    transition: none;
    opacity: 0;
    pointer-events: none;
    transform: scale(0.88);
    /* Drop the animations entirely rather than pausing them. kfWindowEnter
       runs with "both" fill, so a paused-but-filled animation keeps owning the
       opacity property and holds its end frame (opacity: 1) — which silently
       overrode the opacity: 0 above and left toggled-off windows fully
       visible. animation: none hands opacity back to this rule so the window
       actually disappears. */
    animation: none;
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
