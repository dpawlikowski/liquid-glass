import React, { useRef, useState, useCallback } from "react";
import { useDrag } from "../hooks/useDrag.js";

/**
 * Generic draggable wrapper.
 * Renders children inside a positioned div, with velocity-squish distortion.
 * `StyledEl` should be a styled-components variant of GlassWindow.
 */
export function DraggableWindow({
  StyledEl,
  id,
  className = "",
  floatDelay = "0s",
  enterDelay = "0ms",
  visible = true,
  onBringToFront,
  children,
  ...rest
}) {
  const elRef = useRef(null);
  const [pos, setPos] = useState({ left: null, top: null });

  const handleMove = useCallback((left, top) => {
    setPos({ left, top });
  }, []);

  const dragHandlers = useDrag({
    elRef,
    onMove: handleMove,
    onBringToFront,
  });

  const posStyle = pos.left !== null
    ? { left: pos.left, top: pos.top }
    : {};

  const classes = [
    className,
    !visible && "is-hidden",
  ].filter(Boolean).join(" ");

  return (
    <StyledEl
      ref={elRef}
      id={id}
      className={classes || undefined}
      $floatDelay={floatDelay}
      $enterDelay={enterDelay}
      style={posStyle}
      {...dragHandlers}
      {...rest}
    >
      <span className="liquid-glass__refraction" aria-hidden="true" />
      <div className="liquid-glass__content">
        {children}
      </div>
    </StyledEl>
  );
}
