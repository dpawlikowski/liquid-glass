import React, { useState, useCallback } from "react";
import styled from "styled-components";
import { DraggableWindow } from "./DraggableWindow.jsx";
import { NotifWindow } from "../styled/GlassWindow.js";
import { color } from "../styled/theme.js";
import { kfNotifEnter } from "../styled/GlobalStyles.js";
import { WINDOWS } from "../windows.config.js";

const WIN = WINDOWS.find(w => w.key === "notif");

const Content = styled.div`display: grid; gap: 12px;`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const Title = styled.span`
  font-size: 0.8rem;
  font-weight: 800;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: rgb(${color.ink} / 0.6);
`;

const ClearBtn = styled.button`
  padding: 3px 10px;
  border: 1px solid rgb(${color.ink} / 0.18);
  border-radius: 100px;
  background: rgb(255 255 255 / 0.4);
  font-size: 0.72rem;
  font-weight: 700;
  color: rgb(${color.ink} / 0.7);
  cursor: pointer;
  transition: background 0.15s, transform 0.15s;
  &:hover  { background: rgb(255 255 255 / 0.65); }
  &:active { transform: scale(0.95); }
`;

const List = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 8px;
`;

const NOTIF_BORDER_COLOR = {
  info:    color.sky,
  success: color.teal,
  warn:    color.amber,
  default: `rgb(${color.ink} / 0.2)`,
};

const Item = styled.li`
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 10px;
  align-items: start;
  padding: 10px 12px;
  border-radius: 12px;
  border-left: 3px solid ${({ $type }) => NOTIF_BORDER_COLOR[$type] ?? NOTIF_BORDER_COLOR.default};
  background: rgb(255 255 255 / 0.28);
  animation: ${kfNotifEnter} 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) both;
  transition: opacity 0.3s ease, transform 0.3s ease, max-height 0.35s ease, padding 0.3s ease, margin 0.3s ease;
  max-height: 120px;
  overflow: hidden;

  &.is-dismissing {
    opacity: 0;
    transform: translateX(20px) scale(0.96);
    max-height: 0;
    padding-top: 0;
    padding-bottom: 0;
  }
`;

const Icon = styled.span`font-size: 1rem; line-height: 1.4;`;
const Body = styled.div`display: grid; gap: 2px;`;
const Msg  = styled.p`
  margin: 0;
  font-size: 0.8rem;
  line-height: 1.4;
  color: rgb(${color.ink} / 0.82);
  strong { font-weight: 800; }
`;
const When = styled.time`
  font-size: 0.68rem;
  color: rgb(${color.ink} / 0.45);
  font-weight: 600;
`;

const DismissBtn = styled.button`
  width: 20px;
  height: 20px;
  padding: 0;
  border: none;
  background: none;
  cursor: pointer;
  font-size: 1rem;
  color: rgb(${color.ink} / 0.4);
  line-height: 1;
  border-radius: 4px;
  display: grid;
  place-items: center;
  transition: color 0.15s, background 0.15s;
  &:hover { color: rgb(${color.ink} / 1); background: rgb(${color.ink} / 0.08); }
`;

const AddBtn = styled.button`
  width: 100%;
  padding: 8px;
  border: 1px dashed rgb(${color.ink} / 0.22);
  border-radius: 10px;
  background: none;
  cursor: pointer;
  font-size: 0.78rem;
  font-weight: 700;
  color: rgb(${color.ink} / 0.5);
  transition: background 0.15s, color 0.15s, border-color 0.15s;
  &:hover {
    background: rgb(255 255 255 / 0.35);
    color: rgb(${color.ink} / 0.8);
    border-color: rgb(${color.ink} / 0.38);
  }
`;

const INITIAL = [
  { id: 1, type: "info",    icon: "💧", msg: <>Blur updated to <strong>8px</strong></>, when: "just now" },
  { id: 2, type: "success", icon: "✨", msg: <>Vivid preset activated</>,              when: "2m ago"   },
  { id: 3, type: "warn",    icon: "⚡", msg: <>High refraction may affect perf on low-end devices</>, when: "5m ago" },
  { id: 4, type: "default", icon: "🎛️", msg: <>Drag any window fast to feel the squish</>, when: "10m ago" },
];

const TEMPLATES = [
  { type: "info",    icon: "💧", msg: <>Blur adjusted to <strong>12px</strong></> },
  { type: "success", icon: "🎨", msg: <>Background changed to <strong>Aurora</strong></> },
  { type: "warn",    icon: "⚠️", msg: <>Try dragging windows fast for squish effect</> },
  { type: "default", icon: "✦",  msg: <>Glass artifacts mode activated</> },
  { type: "success", icon: "✨", msg: <>Refraction scale at maximum</> },
];

export function Notifications({ visible, onBringToFront }) {
  const [items, setItems] = useState(INITIAL);
  const [tplIdx, setTplIdx] = useState(0);

  const dismiss = useCallback((id) => {
    setItems(prev => prev.filter(n => n.id !== id));
  }, []);

  const addNew = useCallback(() => {
    const tpl = TEMPLATES[tplIdx % TEMPLATES.length];
    setTplIdx(i => i + 1);
    setItems(prev => [{ id: Date.now(), ...tpl, when: "just now" }, ...prev]);
  }, [tplIdx]);

  return (
    <DraggableWindow
      StyledEl={NotifWindow}
      id={WIN.id}
      className="liquid-glass liquid-glass--subtle"
      floatDelay={WIN.floatDelay}
      enterDelay={WIN.enterDelay}
      visible={visible}
      onBringToFront={onBringToFront}
      role="region"
      aria-label="Notifications"
      tabIndex={0}
    >
      <Content>
        <Header>
          <Title>Notifications</Title>
          <ClearBtn onClick={() => setItems([])}>Clear all</ClearBtn>
        </Header>
        <List role="list">
          {items.map(n => (
            <Item key={n.id} $type={n.type}>
              <Icon aria-hidden="true">{n.icon}</Icon>
              <Body>
                <Msg>{n.msg}</Msg>
                <When>{n.when}</When>
              </Body>
              <DismissBtn aria-label="Dismiss" onClick={() => dismiss(n.id)}>×</DismissBtn>
            </Item>
          ))}
        </List>
        <AddBtn onClick={addNew}>+ Add notification</AddBtn>
      </Content>
    </DraggableWindow>
  );
}
