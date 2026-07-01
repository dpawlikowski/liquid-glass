import React, { useState } from "react";
import styled from "styled-components";
import { color, zIndex, radius } from "../styled/theme.js";
import { WINDOWS } from "../windows.config.js";
import { LIQUID_GLASS_LIMITS } from "../../../src/index.js";
import { PRESETS, DRAG_DISTORTION_PRESETS } from "../../../src/core/constants.js";
import { matchPreset } from "../utils/presetMath.js";

// <input> chokes on an unknown `default` prop — strip it, keep min/max/step.
function rangeAttrs({ min, max, step }) {
  return { min, max, step };
}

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

// Collapsed by default (just the header row) — expanded, the full slider
// list is tall enough to blanket the Player/Notifications windows that also
// dock to the right edge (all three shared one z-index-20-vs-10 corner with
// no collision awareness). Capping height + scrolling keeps even the
// expanded panel from growing past the viewport.
const Grid = styled.div`
  display: ${({ $open }) => ($open ? "grid" : "none")};
  gap: 12px;
  max-height: min(64vh, 560px);
  overflow-y: auto;
  padding-right: 4px;
  margin-top: 12px;
`;

const PanelHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const PanelTitle = styled.span`
  font-size: 0.8rem;
  font-weight: 800;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: rgb(${color.ink} / 0.6);
`;

const Toggles = styled.div`display: flex; gap: 5px; align-items: center;`;

const ExpandBtn = styled.button`
  width: 28px;
  height: 28px;
  padding: 0;
  border: 1px solid rgb(${color.ink} / 0.2);
  border-radius: 7px;
  background: rgb(255 255 255 / 0.3);
  cursor: pointer;
  font-size: 0.85rem;
  font-weight: 800;
  color: rgb(${color.ink} / 0.6);
  display: grid;
  place-items: center;
  transition: transform 0.2s, background 0.15s;
  transform: rotate(${({ $open }) => ($open ? "180deg" : "0deg")});
  &:hover { background: rgb(255 255 255 / 0.55); }
`;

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

  &:focus-visible {
    outline: 2px solid #142046;
    outline-offset: 2px;
  }
`;

const Range = styled.input.attrs({ type: "range" })`
  /* Larger hit target than the native default — the thumb itself stays the
     same visual size but is easier to grab, especially on touch. */
  width: 100%;
  height: 24px;
  margin: 0;
  accent-color: #142046;
  cursor: pointer;
  touch-action: none;

  &::-webkit-slider-thumb {
    width: 20px;
    height: 20px;
  }

  &::-moz-range-thumb {
    width: 20px;
    height: 20px;
  }

  &:focus-visible {
    outline: 2px solid #142046;
    outline-offset: 4px;
  }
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
    blur, refraction, saturate, opacity, artifacts,
    motion, floatAnim, compare, bg,
    transparency, activation,
    dragReturn, dragSkew, dragCornerPull,
    dragScaleSensitivity, dragScaleMax,
    wins,
  } = state;

  // Derived from WINDOWS config — no duplication of window metadata here.

  // Collapsed by default — see the Grid styled-component comment above for
  // why (this panel used to blanket the Player/Notifications windows).
  const [open, setOpen] = useState(false);

  // Reflect the sliders' actual current values rather than the last-picked
  // preset label — see matchPreset's comment above.
  const presetMatch = matchPreset({ blur, refraction, saturate, opacity }, PRESETS);
  const dragDistortionMatch = matchPreset(
    { skew: dragSkew, cornerPull: dragCornerPull, scaleSensitivity: dragScaleSensitivity, scaleMax: dragScaleMax },
    DRAG_DISTORTION_PRESETS,
  );

  return (
    <Panel className="liquid-glass liquid-glass--subtle" aria-label="Controls">
      <span className="liquid-glass__refraction" aria-hidden="true" />
      <div className="liquid-glass__content">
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
            <ExpandBtn
              $open={open}
              aria-expanded={open}
              aria-label={open ? "Collapse controls" : "Expand controls"}
              title={open ? "Collapse controls" : "Expand controls"}
              onClick={() => setOpen(o => !o)}
            >
              ▾
            </ExpandBtn>
          </Toggles>
        </PanelHeader>

        <Grid $open={open}>

          <Row>
            <Label htmlFor="cp-preset">Preset</Label>
            <Select
              id="cp-preset"
              value={presetMatch ?? "custom"}
              onChange={e => dispatch({ type: "SET_PRESET", value: e.target.value })}
            >
              <option value="vivid">Vivid</option>
              <option value="subtle">Subtle</option>
              <option value="vision">Vision</option>
              {presetMatch === null && <option value="custom" disabled>Custom</option>}
            </Select>
          </Row>

          <Row>
            <Label htmlFor="cp-blur">Blur</Label>
            <Range id="cp-blur" {...rangeAttrs(LIQUID_GLASS_LIMITS.blur)} value={blur}
              aria-valuetext={`${blur}px`}
              onChange={e => dispatch({ type: "SET_BLUR", value: e.target.value })} />
          </Row>

          <Row>
            <Label htmlFor="cp-scale">Refraction</Label>
            <Range id="cp-scale" {...rangeAttrs(LIQUID_GLASS_LIMITS.refraction)} value={refraction}
              aria-valuetext={`${refraction}`}
              onChange={e => dispatch({ type: "SET_REFRACTION", value: e.target.value })} />
          </Row>

          <Row>
            <Label htmlFor="cp-sat">Saturation</Label>
            <Range id="cp-sat" {...rangeAttrs(LIQUID_GLASS_LIMITS.saturate)} value={saturate}
              aria-valuetext={`${saturate}%`}
              onChange={e => dispatch({ type: "SET_SATURATE", value: e.target.value })} />
          </Row>

          <Row>
            <Label htmlFor="cp-opacity">Opacity</Label>
            <Range id="cp-opacity" {...rangeAttrs(LIQUID_GLASS_LIMITS.opacity)} value={opacity}
              aria-valuetext={`${opacity}%`}
              onChange={e => dispatch({ type: "SET_OPACITY", value: e.target.value })} />
          </Row>

          <Row>
            <Label htmlFor="cp-transparency">Transparency</Label>
            <Select
              id="cp-transparency"
              value={transparency}
              onChange={e => dispatch({ type: "SET_TRANSPARENCY", value: e.target.value })}
            >
              <option value="static">Static</option>
              <option value="pulse-subtle">Pulse (subtle)</option>
              <option value="pulse-vivid">Pulse (vivid)</option>
            </Select>
          </Row>

          <Row>
            <Label htmlFor="cp-activation">Effect</Label>
            <Select
              id="cp-activation"
              value={activation}
              onChange={e => dispatch({ type: "SET_ACTIVATION", value: e.target.value })}
            >
              <option value="always">Always on</option>
              <option value="drag">Only while dragging</option>
            </Select>
          </Row>

          <Row>
            <Label htmlFor="cp-drag-return">Drag return</Label>
            <Select
              id="cp-drag-return"
              value={dragReturn}
              onChange={e => dispatch({ type: "SET_DRAG_RETURN", value: e.target.value })}
            >
              <option value="bouncy">Bouncy</option>
              <option value="smooth">Smooth</option>
              <option value="snappy">Snappy</option>
            </Select>
          </Row>

          <Row>
            <Label htmlFor="cp-drag-distortion">Drag stretch</Label>
            <Select
              id="cp-drag-distortion"
              value={dragDistortionMatch ?? "custom"}
              onChange={e => dispatch({ type: "SET_DRAG_DISTORTION", value: e.target.value })}
            >
              <option value="none">None</option>
              <option value="subtle">Subtle</option>
              <option value="elastic">Elastic (rubbery)</option>
              <option value="wild">Wild</option>
              {dragDistortionMatch === null && <option value="custom" disabled>Custom</option>}
            </Select>
          </Row>

          <Row>
            <Label htmlFor="cp-drag-skew">Drag skew</Label>
            <Range id="cp-drag-skew" {...rangeAttrs(LIQUID_GLASS_LIMITS.dragSkew)} value={dragSkew}
              aria-valuetext={`${dragSkew}`}
              onChange={e => dispatch({ type: "SET_DRAG_SKEW", value: e.target.value })} />
          </Row>

          <Row>
            <Label htmlFor="cp-corner-pull">Corner pull</Label>
            <Range id="cp-corner-pull" {...rangeAttrs(LIQUID_GLASS_LIMITS.dragCornerPull)} value={dragCornerPull}
              aria-valuetext={`${dragCornerPull}`}
              onChange={e => dispatch({ type: "SET_DRAG_CORNER_PULL", value: e.target.value })} />
          </Row>

          <Row>
            <Label htmlFor="cp-scale-sens">Stretch scale</Label>
            <Range id="cp-scale-sens" {...rangeAttrs(LIQUID_GLASS_LIMITS.dragScaleSensitivity)} value={dragScaleSensitivity}
              aria-valuetext={`${dragScaleSensitivity}`}
              onChange={e => dispatch({ type: "SET_DRAG_SCALE_SENSITIVITY", value: e.target.value })} />
          </Row>

          <Row>
            <Label htmlFor="cp-scale-max">Stretch max</Label>
            <Range id="cp-scale-max" {...rangeAttrs(LIQUID_GLASS_LIMITS.dragScaleMax)} value={dragScaleMax}
              aria-valuetext={`${dragScaleMax}`}
              onChange={e => dispatch({ type: "SET_DRAG_SCALE_MAX", value: e.target.value })} />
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
