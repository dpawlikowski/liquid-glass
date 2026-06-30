import React, { useRef, useEffect } from "react";
import styled from "styled-components";
import { DraggableWindow } from "./DraggableWindow.jsx";
import { ClockWindow } from "../styled/GlassWindow.js";
import { color } from "../styled/theme.js";
import { useClock } from "../hooks/useClock.js";
import { WINDOWS } from "../windows.config.js";

const WIN = WINDOWS.find(w => w.key === "clock");

const Content = styled.div`
  display: grid;
  gap: 4px;
  justify-items: center;
`;

const TimeDisplay = styled.div`
  font-size: clamp(1.6rem, 5vw, 2.2rem);
  font-weight: 800;
  letter-spacing: -0.02em;
  color: rgb(${color.ink} / 1);
  font-variant-numeric: tabular-nums;
`;

const DateDisplay = styled.div`
  font-size: 0.78rem;
  font-weight: 600;
  color: rgb(${color.ink} / 0.58);
  margin-bottom: 10px;
`;

const Canvas = styled.canvas`
  display: block;
  margin: 2px auto;
  border-radius: 50%;
`;

const Zone = styled.div`
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: rgb(${color.ink} / 0.45);
  margin-top: 6px;
`;

function drawClock(canvas, now) {
  const ctx = canvas.getContext("2d");
  const W = canvas.width, H = canvas.height;
  const cx = W / 2, cy = H / 2, r = W / 2 - 4;

  ctx.clearRect(0, 0, W, H);

  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle   = "rgba(255,255,255,0.18)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.38)";
  ctx.lineWidth   = 1.5;
  ctx.stroke();

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const inner = i % 3 === 0 ? r - 10 : r - 6;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
    ctx.lineTo(cx + Math.cos(a) * (r - 2), cy + Math.sin(a) * (r - 2));
    ctx.strokeStyle = "rgba(16,20,38,0.45)";
    ctx.lineWidth   = i % 3 === 0 ? 2 : 1;
    ctx.stroke();
  }

  const h = now.getHours() % 12, m = now.getMinutes(), s = now.getSeconds();

  function hand(angle, length, width, color) {
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(angle - Math.PI / 2) * length, cy + Math.sin(angle - Math.PI / 2) * length);
    ctx.strokeStyle = color;
    ctx.lineWidth   = width;
    ctx.lineCap     = "round";
    ctx.stroke();
  }

  hand((h + m / 60) / 12 * Math.PI * 2, r * 0.52, 3, "rgba(16,20,38,0.82)");
  hand((m + s / 60) / 60 * Math.PI * 2, r * 0.72, 2, "rgba(16,20,38,0.72)");
  hand(s / 60 * Math.PI * 2,            r * 0.82, 1, "#ec4899");

  ctx.beginPath();
  ctx.arc(cx, cy, 3, 0, Math.PI * 2);
  ctx.fillStyle = "#ec4899";
  ctx.fill();
}

export function ClockWidget({ visible, onBringToFront }) {
  const canvasRef = useRef(null);
  const { hh, mm, ss, date, now } = useClock();

  useEffect(() => {
    if (canvasRef.current) drawClock(canvasRef.current, now);
  }, [now]);

  return (
    <DraggableWindow
      StyledEl={ClockWindow}
      id={WIN.id}
      className="liquid-glass liquid-glass--subtle"
      floatDelay={WIN.floatDelay}
      enterDelay={WIN.enterDelay}
      visible={visible}
      onBringToFront={onBringToFront}
      role="region"
      aria-label="Clock"
      tabIndex={0}
    >
      <Content>
        <TimeDisplay aria-live="polite" aria-atomic="true">
          {hh}:{mm}:{ss}
        </TimeDisplay>
        <DateDisplay>{date}</DateDisplay>
        <Canvas ref={canvasRef} width={110} height={110} aria-hidden="true" />
        <Zone>Local time</Zone>
      </Content>
    </DraggableWindow>
  );
}
