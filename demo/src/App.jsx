import React, { useReducer, useEffect, useCallback } from "react";
import styled from "styled-components";
import {
  injectLiquidGlassFilter,
  setLiquidGlassMotion,
  updateLiquidGlassFilter,
  filterDefaults,
} from "../../src/index.js";
import {
  DRAG_RETURN_PRESETS,
  DRAG_RETURN_DEFAULT,
  LIQUID_GLASS_LIMITS,
  PRESETS,
  PRESET_DEFAULT,
  DRAG_DISTORTION_PRESETS,
  DRAG_DISTORTION_DEFAULT,
} from "../../src/core/constants.js";
import { GlobalStyles, kfOrbFloat } from "./styled/GlobalStyles.js";
import { HeroCard }      from "./components/HeroCard.jsx";
import { MediaPlayer }   from "./components/MediaPlayer.jsx";
import { ClockWidget }   from "./components/ClockWidget.jsx";
import { Notifications } from "./components/Notifications.jsx";
import { ControlPanel }  from "./components/ControlPanel.jsx";
import { color, zIndex } from "./styled/theme.js";
import { WINDOWS, INITIAL_VISIBILITY } from "./windows.config.js";
import { DRAG_SKEW_STRENGTH, DRAG_CORNER_PULL_STRENGTH } from "./utils/dragMath.js";

const FILTER_ID = filterDefaults.id;

/* ── Reducer ────────────────────────────────────────────────────────── */

const INITIAL = {
  preset:     PRESET_DEFAULT,
  blur:       LIQUID_GLASS_LIMITS.blur.default,
  refraction: LIQUID_GLASS_LIMITS.refraction.default,   // single source of truth
  saturate:   LIQUID_GLASS_LIMITS.saturate.default,
  opacity:    LIQUID_GLASS_LIMITS.opacity.default,      // percent; maps to --lg-opacity 0–1
  artifacts:  false,
  motion:     filterDefaults.animate,
  floatAnim:  true,
  compare:    false,
  bg:         "prism",
  transparency: "static",  // "static" | "pulse-subtle" | "pulse-vivid"
  activation:   "always",  // "always" | "drag"
  dragReturn:    DRAG_RETURN_DEFAULT,   // "bouncy" | "smooth" | "snappy"
  dragDistortion: DRAG_DISTORTION_DEFAULT, // "none" | "subtle" | "elastic" | "wild"
  dragSkew:      DRAG_SKEW_STRENGTH,
  dragCornerPull: DRAG_CORNER_PULL_STRENGTH,
  dragScaleSensitivity: DRAG_DISTORTION_PRESETS[DRAG_DISTORTION_DEFAULT].scaleSensitivity,
  dragScaleMax:         DRAG_DISTORTION_PRESETS[DRAG_DISTORTION_DEFAULT].scaleMax,
  wins:       INITIAL_VISIBILITY,
};

function reducer(state, action) {
  switch (action.type) {
    // Selecting a preset drives every optical slider at once — not just a
    // label — so Vivid/Subtle/Vision actually change how the glass looks.
    case "SET_PRESET": {
      const values = PRESETS[action.value] ?? {};
      return { ...state, preset: action.value, ...values };
    }
    case "SET_BLUR":       return { ...state, blur:       Number(action.value) };
    case "SET_REFRACTION": return { ...state, refraction: Number(action.value) };
    case "SET_SATURATE":   return { ...state, saturate:   Number(action.value) };
    case "SET_OPACITY":    return { ...state, opacity:    Number(action.value) };
    case "SET_ARTIFACTS":  return { ...state, artifacts:  action.value };
    case "SET_MOTION":     return { ...state, motion:     action.value };
    case "SET_FLOAT":      return { ...state, floatAnim:  action.value };
    case "SET_COMPARE":    return { ...state, compare:    action.value };
    case "SET_BG":         return { ...state, bg:         action.value };
    case "SET_TRANSPARENCY": return { ...state, transparency: action.value };
    case "SET_ACTIVATION":   return { ...state, activation:   action.value };
    case "SET_DRAG_RETURN":      return { ...state, dragReturn:     action.value };
    // Selecting a named intensity ("none"/"subtle"/"elastic"/"wild") sets
    // skew + corner pull + scale together — the sliders below still let
    // someone hand-tune from whatever this preset started them at.
    case "SET_DRAG_DISTORTION": {
      const values = DRAG_DISTORTION_PRESETS[action.value] ?? {};
      return {
        ...state,
        dragDistortion: action.value,
        dragSkew: values.skew,
        dragCornerPull: values.cornerPull,
        dragScaleSensitivity: values.scaleSensitivity,
        dragScaleMax: values.scaleMax,
      };
    }
    case "SET_DRAG_SKEW":        return { ...state, dragSkew:       Number(action.value) };
    case "SET_DRAG_CORNER_PULL": return { ...state, dragCornerPull: Number(action.value) };
    case "SET_DRAG_SCALE_SENSITIVITY": return { ...state, dragScaleSensitivity: Number(action.value) };
    case "SET_DRAG_SCALE_MAX":         return { ...state, dragScaleMax:         Number(action.value) };
    case "TOGGLE_WIN":
      return { ...state, wins: { ...state.wins, [action.key]: !state.wins[action.key] } };
    default:
      return state;
  }
}

/* ── Styled scene ───────────────────────────────────────────────────── */

const BG = {
  prism:  `url("../assets/prism-field.svg")`,
  aurora: `radial-gradient(ellipse at 20% 60%, #4f1a8a 0%, transparent 55%),
           radial-gradient(ellipse at 80% 20%, #0d4f6e 0%, transparent 55%),
           radial-gradient(ellipse at 55% 85%, #0a5e3f 0%, transparent 50%),
           linear-gradient(160deg, #080818 0%, #0d0d2b 100%)`,
  mesh:   `radial-gradient(at 0%   0%,   #fbc2eb 0px, transparent 50%),
           radial-gradient(at 100% 0%,   #a18cd1 0px, transparent 50%),
           radial-gradient(at 50%  100%, #ffecd2 0px, transparent 50%),
           radial-gradient(at 0%   100%, #a1c4fd 0px, transparent 50%),
           radial-gradient(at 100% 100%, #c2e9fb 0px, transparent 50%),
           #e8d5f0`,
  city:   `radial-gradient(ellipse at 50% 100%, #ff6b35 0%, transparent 40%),
           radial-gradient(ellipse at 20% 70%,  #c850c0 0%, transparent 35%),
           radial-gradient(ellipse at 80% 60%,  #4158d0 0%, transparent 40%),
           linear-gradient(180deg, #020208 0%, #0a0510 60%, #180818 100%)`,
};

const Scene = styled.section`
  position: relative;
  min-height: 100vh;
  overflow: hidden;
  transition: background 0.6s ease;
  background: ${({ $bg }) => BG[$bg] ?? BG.prism};
  background-position: center;
  background-size: cover;

  &::before {
    position: absolute;
    inset: 0;
    content: "";
    background:
      linear-gradient(90deg, rgb(${color.white} / 0.08) 1px, transparent 1px),
      linear-gradient(0deg,  rgb(${color.white} / 0.08) 1px, transparent 1px);
    background-size: 52px 52px;
    mask-image: linear-gradient(to bottom, transparent, black 20%, black 80%, transparent);
    pointer-events: none;
    z-index: 0;
  }
`;

const Grain = styled.div`
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  background-image:
    radial-gradient(circle at 20% 30%, rgb(${color.white} / 0.22), transparent 28%),
    radial-gradient(circle at 80% 18%, rgb(${color.white} / 0.14), transparent 30%),
    radial-gradient(circle at 60% 78%, rgb(30 39 84 / 0.28),       transparent 34%);
`;

const Orb = styled.div`
  position: absolute;
  pointer-events: none;
  border-radius: 50%;
  filter: blur(60px);
  z-index: 0;
  animation: ${kfOrbFloat} ${({ $dur }) => $dur} ease-in-out infinite ${({ $delay }) => $delay};
  opacity: ${({ $visible }) => ($visible ? 0.35 : 0)};
  transition: opacity 0.6s ease;
`;

// Docked to the top-right instead of sharing the bottom-right corner with the
// Controls panel — the two were independently anchored to the same corner
// and collided whenever the (taller) Controls panel grew past ~220-280px.
const Comparison = styled.div`
  position: absolute;
  right: clamp(18px, 4vw, 52px);
  top: clamp(18px, 4vh, 52px);
  display: ${({ $visible }) => ($visible ? "grid" : "none")};
  grid-template-columns: repeat(2, minmax(130px, 1fr));
  gap: 12px;
  width: min(360px, calc(100vw - 36px));
  z-index: 15;
`;

const CmpItem = styled.div`
  display: grid;
  min-height: 88px;
  place-items: center;
  padding: 16px;
  text-align: center;
  font-weight: 800;
  font-size: 0.88rem;
`;

// The base .liquid-glass rule always includes the SVG displacement filter in
// its backdrop-filter (see the `@supports (backdrop-filter: url(...))` block
// in liquid-glass.css) regardless of any inline `filter` style — `filter`
// and `backdrop-filter` are different properties, so the old
// `style={{ filter: "none" }}` never actually removed the distortion. This
// is what made "Flat glass" barely distinguishable from "Liquid glass": both
// were refracting identically. Overriding backdrop-filter directly (plain
// blur+saturate, no --lg-filter reference) and hiding the chromatic-edge
// pseudo-element gives an honestly flat card to compare against.
const FlatCmpItem = styled(CmpItem)`
  -webkit-backdrop-filter: blur(var(--lg-blur)) saturate(100%) !important;
          backdrop-filter: blur(var(--lg-blur)) saturate(100%) !important;
  &::after { content: none; }
`;

/* Decorative orbs — visible only on dark backgrounds */
const ORBS = [
  { bg: color.purple, dur: "12s", delay: "0s",  style: { width: 320, height: 320, top: "10%",  left: "15%"  } },
  { bg: color.cyan,   dur: "12s", delay: "-4s", style: { width: 260, height: 260, top: "50%",  right: "10%" } },
  { bg: color.teal,   dur: "12s", delay: "-8s", style: { width: 200, height: 200, bottom: "15%", left: "40%" } },
];

/* ── App ─────────────────────────────────────────────────────────────── */

export function App() {
  const [state, dispatch] = useReducer(reducer, INITIAL);

  const orbVisible = state.bg === "aurora" || state.bg === "city";

  useEffect(() => {
    injectLiquidGlassFilter({ id: FILTER_ID, scale: INITIAL.refraction, animate: INITIAL.motion });
  }, []);

  useEffect(() => {
    updateLiquidGlassFilter(FILTER_ID, { scale: state.refraction });
  }, [state.refraction]);

  useEffect(() => {
    setLiquidGlassMotion(FILTER_ID, state.motion, {
      baseFrequency: filterDefaults.baseFrequency,
      duration:      filterDefaults.duration,
    });
  }, [state.motion]);

  useEffect(() => {
    const r = document.documentElement;
    r.style.setProperty("--lg-blur",    `${state.blur}px`);
    r.style.setProperty("--lg-saturate", `${state.saturate}%`);
    const op = state.opacity / 100;
    // Border alpha tracks opacity so the rim never looks heavier than the fill.
    r.style.setProperty("--lg-opacity",       `${op}`);
    r.style.setProperty("--lg-border-opacity", `${Math.max(0.12, op * 0.8)}`);
    // Mirrored under "-active" names so drag-only mode (GlobalStyles.js) can
    // restore the user's actual configured values instead of a hardcoded
    // fallback when reinstating the effect on `.is-dragging`.
    r.style.setProperty("--lg-blur-active",    `${state.blur}px`);
    r.style.setProperty("--lg-saturate-active", `${state.saturate}%`);
    r.style.setProperty("--lg-opacity-active",  `${op}`);
  }, [state.blur, state.saturate, state.opacity]);

  useEffect(() => {
    const sceneImages = { prism: `url("../assets/prism-field.svg")` };
    const val = sceneImages[state.bg] ?? "none";
    document.documentElement.style.setProperty("--demo-scene", val);
    document.documentElement.style.setProperty("--lg-scene-background", "var(--demo-scene)");
  }, [state.bg]);

  useEffect(() => {
    document.body.classList.toggle("glass-artifacts", state.artifacts);
  }, [state.artifacts]);

  useEffect(() => {
    document.body.classList.toggle("no-float", !state.floatAnim);
  }, [state.floatAnim]);

  useEffect(() => {
    document.body.classList.toggle("lg-pulse-subtle", state.transparency === "pulse-subtle");
    document.body.classList.toggle("lg-pulse-vivid",  state.transparency === "pulse-vivid");
  }, [state.transparency]);

  useEffect(() => {
    document.body.classList.toggle("lg-drag-only", state.activation === "drag");
  }, [state.activation]);

  useEffect(() => {
    const { easing, duration } = DRAG_RETURN_PRESETS[state.dragReturn] ?? DRAG_RETURN_PRESETS[DRAG_RETURN_DEFAULT];
    const r = document.documentElement;
    r.style.setProperty("--drag-return-easing",   easing);
    r.style.setProperty("--drag-return-duration", duration);
  }, [state.dragReturn]);

  useEffect(() => {
    const r = document.documentElement;
    r.style.setProperty("--drag-skew-strength",        `${state.dragSkew}`);
    r.style.setProperty("--drag-corner-pull-strength", `${state.dragCornerPull}`);
    r.style.setProperty("--drag-scale-sensitivity",    `${state.dragScaleSensitivity}`);
    r.style.setProperty("--drag-scale-max",            `${state.dragScaleMax}`);
  }, [state.dragSkew, state.dragCornerPull, state.dragScaleSensitivity, state.dragScaleMax]);

  const bringToFront = useCallback((id) => {
    document.querySelectorAll(".glass-window").forEach(el => {
      el.style.zIndex = el.id === id ? String(zIndex.windowFront) : "";
    });
  }, []);

  return (
    <>
      <GlobalStyles />
      <main>
        <Scene $bg={state.bg} aria-label="Liquid glass demo">
          <Grain aria-hidden="true" />
          {ORBS.map(({ bg, dur, delay, style }) => (
            <Orb
              key={bg}
              $visible={orbVisible}
              $dur={dur}
              $delay={delay}
              style={{ ...style, background: bg }}
              aria-hidden="true"
            />
          ))}

          <HeroCard
            visible={state.wins.hero}
            preset={state.preset}
            onBringToFront={() => bringToFront("winHero")}
          />
          <MediaPlayer
            visible={state.wins.player}
            onBringToFront={() => bringToFront("winPlayer")}
          />
          <ClockWidget
            visible={state.wins.clock}
            onBringToFront={() => bringToFront("winClock")}
          />
          <Notifications
            visible={state.wins.notif}
            onBringToFront={() => bringToFront("winNotif")}
          />

          <ControlPanel state={state} dispatch={dispatch} />

          <Comparison $visible={state.compare}>
            <FlatCmpItem className="liquid-glass">
              <div className="liquid-glass__content"><span>Flat glass</span></div>
            </FlatCmpItem>
            <CmpItem
              className="liquid-glass liquid-glass--vivid"
              style={{
                // Pushed well past the slider-configured resting look so the
                // comparison reads as a clear before/after, not two subtly
                // different frostings.
                "--lg-border-opacity": 0.85,
                "--lg-edge-red": "rgb(255 60 100 / 0.85)",
                "--lg-edge-cyan": "rgb(40 220 255 / 0.8)",
              }}
            >
              <span className="liquid-glass__refraction" aria-hidden="true" />
              <div className="liquid-glass__content"><span>Liquid glass</span></div>
            </CmpItem>
          </Comparison>
        </Scene>
      </main>
    </>
  );
}
