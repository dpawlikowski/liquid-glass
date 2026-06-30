import React from "react";
import styled from "styled-components";
import { DraggableWindow } from "./DraggableWindow.jsx";
import { HeroWindow, Eyebrow, Lead, Badge } from "../styled/GlassWindow.js";
import { color } from "../styled/theme.js";
import { WINDOWS } from "../windows.config.js";

const WIN = WINDOWS.find(w => w.key === "hero");

const MetricRow = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  margin-top: 24px;
`;

const MetricCell = styled.div`
  display: grid;
  min-height: 58px;
  place-items: center;
  border: 1px solid rgb(255 255 255 / 0.34);
  border-radius: 10px;
  background: rgb(255 255 255 / 0.18);
  text-align: center;
  line-height: 1.2;

  strong {
    display: block;
    font-size: 1.4rem;
    color: rgb(${color.ink} / 1);
  }

  span {
    font-size: 0.7rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: rgb(${color.ink} / 0.55);
  }
`;

const H1 = styled.h1`
  margin: 0;
  font-size: clamp(2.8rem, 8vw, 5.5rem);
  line-height: 0.92;
  letter-spacing: -0.02em;
`;

const BadgeRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 18px;
`;

export function HeroCard({ visible, onBringToFront, preset = "vivid" }) {
  return (
    <DraggableWindow
      StyledEl={HeroWindow}
      id={WIN.id}
      className={`liquid-glass liquid-glass--${preset}`}
      floatDelay={WIN.floatDelay}
      enterDelay={WIN.enterDelay}
      visible={visible}
      onBringToFront={onBringToFront}
      role="region"
      aria-label="Hero card"
      tabIndex={0}
    >
      <Eyebrow>Pure CSS + SVG filter</Eyebrow>
      <H1>liquid&#8209;glass</H1>
      <Lead>Refraction, chromatic aberration and ripple — no WebGL, no canvas.</Lead>
      <MetricRow aria-label="Effect details">
        <MetricCell><strong>0</strong><span>deps</span></MetricCell>
        <MetricCell><strong>18</strong><span>scale</span></MetricCell>
        <MetricCell><strong>8px</strong><span>blur</span></MetricCell>
      </MetricRow>
      <BadgeRow>
        <Badge>CSS</Badge>
        <Badge>SVG</Badge>
        <Badge>backdrop-filter</Badge>
        <Badge>zero-deps</Badge>
      </BadgeRow>
    </DraggableWindow>
  );
}
