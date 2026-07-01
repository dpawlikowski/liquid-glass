import React, { useState, useRef, useEffect, useCallback } from "react";
import styled from "styled-components";
import { DraggableWindow } from "./DraggableWindow.jsx";
import { PlayerWindow } from "../styled/GlassWindow.js";
import { kfBarWave, kfSpin } from "../styled/GlobalStyles.js";
import { color } from "../styled/theme.js";
import { WINDOWS } from "../windows.config.js";
import { pctFromClientX, pctFromKey } from "../utils/sliderMath.js";

const WIN = WINDOWS.find(w => w.key === "player");

const TRACK_TOTAL_S = 231;
const INITIAL_PCT   = 44;

function fmt(s) {
  const m = Math.floor(s / 60);
  return `${m}:${Math.floor(s % 60).toString().padStart(2, "0")}`;
}

/* ── Styled pieces ─────────────────────────────────────────────────── */
const Wrap = styled.div`display: grid; gap: 14px;`;

const ArtOuter = styled.div`
  position: relative;
  width: 72px;
  height: 72px;
  margin: 0 auto 4px;
`;

const ArtDisc = styled.div`
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: conic-gradient(from 0deg, ${color.purple}, ${color.pink}, ${color.amber}, ${color.teal}, ${color.sky}, ${color.purple});
  box-shadow: 0 4px 20px rgb(139 92 246 / 0.5);
  animation: ${kfSpin} 4s linear infinite;
  animation-play-state: ${({ $playing }) => ($playing ? "running" : "paused")};
`;

const ArtGroove = styled.div`
  position: absolute;
  inset: 28%;
  border-radius: 50%;
  background: rgb(255 255 255 / 0.92);
  box-shadow: 0 0 0 2px rgb(0 0 0 / 0.1);
`;

const Info = styled.div`text-align: center;`;
const Track  = styled.p`margin: 0; font-size: 0.95rem; font-weight: 750; color: rgb(${color.ink} / 1);`;
const Artist = styled.p`margin: 2px 0 0; font-size: 0.78rem; color: rgb(${color.ink} / 0.56);`;

const Visualizer = styled.div`
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 3px;
  height: 28px;
  padding: 0 8px;
`;

const BarSpan = styled.span`
  flex: 1;
  min-width: 3px;
  max-width: 7px;
  border-radius: 2px;
  background: linear-gradient(to top, ${color.purple}, ${color.pink});
  height: 4px;
  animation: ${kfBarWave} ${({ $dur }) => $dur} ease-in-out infinite;
  animation-delay: ${({ $delay }) => $delay};
  animation-play-state: ${({ $playing }) => ($playing ? "running" : "paused")};
`;

const BAR_PARAMS = [
  ["0.9s","0.0s"],["1.1s","0.1s"],["0.8s","0.2s"],["1.3s","0.15s"],["0.7s","0.05s"],
  ["1.0s","0.3s"],["0.95s","0.0s"],["1.2s","0.25s"],["0.85s","0.1s"],["1.1s","0.2s"],
  ["0.75s","0.35s"],["1.05s","0.05s"],["0.88s","0.15s"],["1.15s","0.28s"],["0.92s","0.08s"],
];

const ProgressRow = styled.div`
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 8px;
`;

const TimeLabel = styled.span`
  font-size: 0.7rem;
  font-weight: 700;
  color: rgb(${color.ink} / 0.52);
  white-space: nowrap;
`;

const BarWrap = styled.div`
  position: relative;
  /* Wider invisible hit area than the 4px visual track so grabbing/dragging
     the thumb is forgiving on both mouse and touch — the old 8px padding
     made the draggable region barely bigger than the thumb itself. */
  padding: 12px 0;
  cursor: pointer;
  touch-action: none;

  &:focus-visible {
    outline: 2px solid ${color.purple};
    outline-offset: 4px;
    border-radius: 4px;
  }
`;

const BarTrack = styled.div`
  position: relative;
  height: 4px;
  border-radius: 2px;
  background: rgb(${color.ink} / 0.14);
`;

const BarFill = styled.div`
  position: absolute;
  top: 0; left: 0; bottom: 0;
  border-radius: 2px;
  background: linear-gradient(to right, ${color.purple}, ${color.pink});
  width: ${({ $pct }) => $pct}%;
  pointer-events: none;
`;

const BarThumb = styled.div`
  position: absolute;
  top: 50%;
  left: ${({ $pct }) => $pct}%;
  width: 12px;
  height: 12px;
  margin-left: -6px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 1px 4px rgb(0 0 0 / 0.25);
  transform: translateY(-50%);
  transition: transform 0.15s ease;
  pointer-events: none;

  ${BarWrap}:hover & { transform: translateY(-50%) scale(1.3); }
`;

const Controls = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
`;

const IconBtn = styled.button`
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  padding: 0;
  border: none;
  background: none;
  cursor: pointer;
  color: rgb(${color.ink} / 0.7);
  font-size: 1rem;
  border-radius: 50%;
  transition: color 0.15s, transform 0.15s;
  &:hover  { color: rgb(${color.ink} / 1); transform: scale(1.1); }
  &:active { transform: scale(0.92); }
`;

const PlayBtn = styled(IconBtn)`
  width: 44px;
  height: 44px;
  font-size: 1.1rem;
  background: rgb(${color.ink} / 1);
  color: #fff;
  box-shadow: 0 4px 14px rgb(${color.ink} / 0.3);
  &:hover { background: #1e2a52; transform: scale(1.08); }
`;

/* ── Component ─────────────────────────────────────────────────────── */
export function MediaPlayer({ visible, onBringToFront }) {
  const [playing, setPlaying] = useState(false);
  const [pct, setPct] = useState(INITIAL_PCT);
  const timer = useRef(null);

  useEffect(() => {
    if (playing) {
      timer.current = setInterval(() => {
        setPct(p => {
          const next = p + (100 / TRACK_TOTAL_S) * 0.25;
          return next >= 100 ? 0 : next;
        });
      }, 250);
    } else {
      clearInterval(timer.current);
    }
    return () => clearInterval(timer.current);
  }, [playing]);

  // Pointer-drag seeking: pointerdown captures the pointer and seeks to the
  // press position, pointermove continues updating `pct` while the pointer
  // stays down (previously only `onClick` fired, so dragging the thumb did
  // nothing until release — the "slider doesn't work" symptom), and
  // pointerup/cancel release capture.
  const seekFromEvent = useCallback((e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setPct(pctFromClientX(e.clientX, rect));
  }, []);

  const onSeekPointerDown = useCallback((e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    seekFromEvent(e);
  }, [seekFromEvent]);

  const onSeekPointerMove = useCallback((e) => {
    if (e.buttons === 0) return;
    seekFromEvent(e);
  }, [seekFromEvent]);

  const onSeekKeyDown = useCallback((e) => {
    setPct(p => {
      const next = pctFromKey(e.key, p);
      if (next === null) return p;
      e.preventDefault();
      return next;
    });
  }, []);

  return (
    <DraggableWindow
      StyledEl={PlayerWindow}
      id={WIN.id}
      className="liquid-glass liquid-glass--vision"
      floatDelay={WIN.floatDelay}
      enterDelay={WIN.enterDelay}
      visible={visible}
      onBringToFront={onBringToFront}
      role="region"
      aria-label="Media player"
      tabIndex={0}
    >
      <Wrap>
        <ArtOuter aria-hidden="true">
          <ArtDisc $playing={playing} />
          <ArtGroove />
        </ArtOuter>

        <Info>
          <Track>Liquid Dreams</Track>
          <Artist>Glass Ensemble</Artist>
        </Info>

        <Visualizer aria-hidden="true">
          {BAR_PARAMS.map(([dur, delay], i) => (
            <BarSpan key={i} $dur={dur} $delay={delay} $playing={playing} />
          ))}
        </Visualizer>

        <ProgressRow>
          <TimeLabel>{fmt((pct / 100) * TRACK_TOTAL_S)}</TimeLabel>
          <BarWrap
            role="slider"
            tabIndex={0}
            aria-label="Seek"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(pct)}
            aria-valuetext={fmt((pct / 100) * TRACK_TOTAL_S)}
            onPointerDown={onSeekPointerDown}
            onPointerMove={onSeekPointerMove}
            onKeyDown={onSeekKeyDown}
          >
            <BarTrack>
              <BarFill $pct={pct} />
              <BarThumb $pct={pct} />
            </BarTrack>
          </BarWrap>
          <TimeLabel>{fmt(TRACK_TOTAL_S)}</TimeLabel>
        </ProgressRow>

        <Controls>
          <IconBtn aria-label="Shuffle">⇌</IconBtn>
          <IconBtn aria-label="Previous">⏮</IconBtn>
          <PlayBtn
            aria-label={playing ? "Pause" : "Play"}
            aria-pressed={playing}
            onClick={() => setPlaying(p => !p)}
          >
            {playing ? "⏸" : "▶"}
          </PlayBtn>
          <IconBtn aria-label="Next">⏭</IconBtn>
          <IconBtn aria-label="Repeat">↺</IconBtn>
        </Controls>
      </Wrap>
    </DraggableWindow>
  );
}
