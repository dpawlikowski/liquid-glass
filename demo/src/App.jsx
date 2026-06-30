import React, { useReducer, useEffect, useCallback } from "react";
import styled from "styled-components";
import {
  injectLiquidGlassFilter,
  setLiquidGlassMotion,
  updateLiquidGlassFilter,
  filterDefaults,
} from "../../src/index.js";
import { GlobalStyles, kfOrbFloat } from "./styled/GlobalStyles.js";
import { HeroCard }      from "./components/HeroCard.jsx";
import { MediaPlayer }   from "./components/MediaPlayer.jsx";
import { ClockWidget }   from "./components/ClockWidget.jsx";
import { Notifications } from "./components/Notifications.jsx";
import { ControlPanel }  from "./components/ControlPanel.jsx";
import { color, zIndex } from "./styled/theme.js";
import { WINDOWS, INITIAL_VISIBILITY } from "./windows.config.js";

const FILTER_ID = filterDefaults.id;

/* ── Reducer ────────────────────────────────────────────────────────── */

const INITIAL = {
  preset:     "vivid",
  blur:       8,
  refraction: filterDefaults.scale,   // single source of truth
  saturate:   180,
  opacity:    58,                     // percent; maps to --lg-opacity 0–1
  artifacts:  false,
  motion:     filterDefaults.animate,
  floatAnim:  true,
  compare:    false,
  bg:         "prism",
  wins:       INITIAL_VISIBILITY,
};

function reducer(state, action) {
  switch (action.type) {
    case "SET_PRESET":     return { ...state, preset:     action.value };
    case "SET_BLUR":       return { ...state, blur:       Number(action.value) };
    case "SET_REFRACTION": return { ...state, refraction: Number(action.value) };
    case "SET_SATURATE":   return { ...state, saturate:   Number(action.value) };
    case "SET_OPACITY":    return { ...state, opacity:    Number(action.value) };
    case "SET_ARTIFACTS":  return { ...state, artifacts:  action.value };
    case "SET_MOTION":     return { ...state, motion:     action.value };
    case "SET_FLOAT":      return { ...state, floatAnim:  action.value };
    case "SET_COMPARE":    return { ...state, compare:    action.value };
    case "SET_BG":         return { ...state, bg:         action.value };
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

const Comparison = styled.div`
  position: absolute;
  right: clamp(18px, 4vw, 52px);
  bottom: clamp(220px, 30vh, 280px);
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
            <CmpItem className="liquid-glass" style={{ filter: "none" }}>
              <div className="liquid-glass__content"><span>Flat glass</span></div>
            </CmpItem>
            <CmpItem className="liquid-glass liquid-glass--vivid">
              <span className="liquid-glass__refraction" aria-hidden="true" />
              <div className="liquid-glass__content"><span>Liquid glass</span></div>
            </CmpItem>
          </Comparison>
        </Scene>
      </main>
    </>
  );
}
