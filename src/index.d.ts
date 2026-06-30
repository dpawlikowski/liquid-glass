export interface LiquidGlassFilterOptions {
  id?: string;
  baseFrequency?: number;
  numOctaves?: number;
  scale?: number;
  seed?: number;
  animate?: boolean;
  duration?: string;
}

export function injectLiquidGlassFilter(options?: LiquidGlassFilterOptions): SVGFilterElement;

export function updateLiquidGlassFilter(
  id?: string,
  options?: LiquidGlassFilterOptions
): SVGFilterElement | null;

export function setLiquidGlassMotion(
  id?: string,
  enabled?: boolean,
  options?: LiquidGlassFilterOptions
): SVGFilterElement | null;
