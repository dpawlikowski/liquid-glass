import React from "react";
import styled from "styled-components";
import { color, zIndex, radius } from "../styled/theme.js";
import { WINDOWS } from "../windows.config.js";

/* ── Styled pieces ─────────────────────────────────────────────────── */
const Panel = styled.aside`
  position: absolute;
  bottom: clamp(18px, 3vh, 40px);
  right: clamp(18px, 3vw, 40px);
  width: min(370px, calc(100vw - 36px));
  padding: 18px;
  z-index: ${zIndex.controls};

  @media (max-width: 760px) {
    bottom: 0; right: 0; left: 0;
    width: 100%;
    border-radius: 20px 20px 0 0;
  }
`;

const Grid = styled.div`display: grid; gap: 12px;`;

const PanelHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2px;
`;

const PanelTitle = styled.span`
  font-size: 0.8rem;
  font-weight: 800;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: rgb(${color.ink} / 0.6);
`;

const Toggles = styled.div`display: flex; gap: 5px;`;

const WinBtn = styled.button`
  width: 28px;
  height: 28px;
  padding: 0;
  border: 1px solid rgb(${color.ink} / ${({ $active }) => ($active ? "0" : "0.2")});
  border-radius: 7px;
  background: ${({ $active }) => ($active ? `rgb(${color.ink} / 1)` : "rgb(255 255 255 / 0.3)")};
  cursor: pointer;
  font-size: 0.78rem;
  font-weight: 800;
  color: ${({ $active }) => ($active ? "#fff" : `rgb(${color.ink} / 0.5)`)};
  transition: background 0.15s, color 0.15s, transform 0.15s;
  display: grid;
  place-items: center;
  &:hover  { background: ${({ $active }) => ($active ? "#1e2a52" : "rgb(255 255 255 / 0.55)")}; }
  &:active { transform: scale(0.9); }
`;

const Row = styled.div`
  display: grid;
  grid-template-columns: 108px 1fr;
  gap: 12px;
  align-items: center;
`;

const Label = styled.label`
  font-size: 0.85rem;
  font-weight: 700;
  color: rgb(${color.ink} / 0.7);
`;

const Select = styled.select`
  width: 100%;
  min-height: 36px;
  padding: 0 10px;
  border: 1px solid rgb(${color.ink} / 0.16);
  border-radius: 8px;
  color: rgb(${color.ink} / 1);
  background: rgb(255 255 255 / 0.52);
  cursor: pointer;
  font: inherit;
`;

const Range = styled.input.attrs({ type: "range" })`
  width: 100%;
  accent-color: #142046;
`;

const ToggleRow = styled.label`
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 0.85rem;
  font-weight: 700;
  color: rgb(${color.ink} / 0.7);
  cursor: pointer;

  input[type="checkbox"] {
    width: 18px;
    height: 18px;
    accent-color: #142046;
    cursor: pointer;
  }
`;

/* ── Component ─────────────────────────────────────────────────────── */
export function ControlPanel({ state, dispatch }) {
  const {
    preset, blur, refraction, saturate, opacity, artifacts,
    motion, floatAnim, compare, bg,
    wins,
  } = state;

  // Derived from WINDOWS config — no duplication of window metadata here.

  return (
    <Panel className="liquid-glass liquid-glass--subtle" aria-label="Controls">
      <span className="liquid-glass__refraction" aria-hidden="true" />
      <div className="liquid-glass__content">
        <Grid>
          <PanelHeader>
            <PanelTitle>Controls</PanelTitle>
            <Toggles role="group" aria-label="Toggle windows">
              {WINDOWS.map(({ key, label, title }) => (
                <WinBtn
                  key={key}
                  $active={wins[key]}
                  title={title}
                  aria-pressed={wins[key]}
                  onClick={() => dispatch({ type: "TOGGLE_WIN", key })}
                >
                  {label}
                </WinBtn>
              ))}
            </Toggles>
          </PanelHeader>

          <Row>
            <Label htmlFor="cp-preset">Preset</Label>
            <Select
              id="cp-preset"
              value={preset}
              onChange={e => dispatch({ type: "SET_PRESET", value: e.target.value })}
            >
              <option value="vivid">Vivid</option>
              <option value="subtle">Subtle</option>
              <option value="vision">Vision</option>
            </Select>
          </Row>

          <Row>
            <Label htmlFor="cp-blur">Blur</Label>
            <Range id="cp-blur" min="2" max="22" value={blur}
              onChange={e => dispatch({ type: "SET_BLUR", value: e.target.value })} />
          </Row>

          <Row>
            <Label htmlFor="cp-scale">Refraction</Label>
            <Range id="cp-scale" min="0" max="25" value={refraction}
              onChange={e => dispatch({ type: "SET_REFRACTION", value: e.target.value })} />
          </Row>

          <Row>
            <Label htmlFor="cp-sat">Saturation</Label>
            <Range id="cp-sat" min="100" max="240" value={saturate}
              onChange={e => dispatch({ type: "SET_SATURATE", value: e.target.value })} />
          </Row>

          <Row>
            <Label htmlFor="cp-opacity">Opacity</Label>
            <Range id="cp-opacity" min="10" max="90" value={opacity}
              onChange={e => dispatch({ type: "SET_OPACITY", value: e.target.value })} />
          </Row>

          <Row>
            <Label htmlFor="cp-bg">Background</Label>
            <Select id="cp-bg" value={bg}
              onChange={e => dispatch({ type: "SET_BG", value: e.target.value })}
            >
              <option value="prism">Prism Field</option>
              <option value="aurora">Aurora</option>
              <option value="mesh">Mesh Gradient</option>
              <option value="city">Night City</option>
            </Select>
          </Row>

          <ToggleRow>
            <input type="checkbox" checked={artifacts}
              onChange={e => dispatch({ type: "SET_ARTIFACTS", value: e.target.checked })} />
            <span>Glass artifacts</span>
          </ToggleRow>

          <ToggleRow>
            <input type="checkbox" checked={motion}
              onChange={e => dispatch({ type: "SET_MOTION", value: e.target.checked })} />
            <span>Refraction motion</span>
          </ToggleRow>

          <ToggleRow>
            <input type="checkbox" checked={floatAnim}
              onChange={e => dispatch({ type: "SET_FLOAT", value: e.target.checked })} />
            <span>Float animation</span>
          </ToggleRow>

          <ToggleRow>
            <input type="checkbox" checked={compare}
              onChange={e => dispatch({ type: "SET_COMPARE", value: e.target.checked })} />
            <span>Compare mode</span>
          </ToggleRow>
        </Grid>
      </div>
    </Panel>
  );
}
