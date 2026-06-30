import type { CSSProperties, ElementType, HTMLAttributes, ReactElement, ReactNode } from "react";

export type LiquidGlassIntensity = "subtle" | "vivid" | "vision" | string;

export interface LiquidGlassProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
  children?: ReactNode;
  className?: string;
  filterId?: string;
  intensity?: LiquidGlassIntensity;
  refractive?: boolean;
  style?: CSSProperties;
}

export function LiquidGlass(props: LiquidGlassProps): ReactElement;
