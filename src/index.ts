export {
  injectLiquidGlassFilter,
  setLiquidGlassMotion,
  updateLiquidGlassFilter,
} from "./core/inject-filter.js";
export type { FilterOptions, MotionOptions } from "./core/inject-filter.js";

/**
 * The default option values used by every filter function.
 * Import this to reference defaults in your own code without hard-coding them.
 *
 * @example
 * import { filterDefaults } from "@dpawlikowski/liquid-glass";
 * setLiquidGlassMotion("my-filter", false, {
 *   baseFrequency: filterDefaults.baseFrequency
 * });
 */
export {
  FILTER_DEFAULTS as filterDefaults,
  SCALE_MIN,
  SCALE_MAX,
  OPACITY_MIN,
  OPACITY_MAX,
  PULSE_DURATION_DEFAULT,
  PULSE_AMPLITUDE_DEFAULT,
  DRAG_ONLY_TRANSITION,
  DRAG_REFRACTION_BOOST,
  DRAG_RETURN_PRESETS,
  DRAG_RETURN_DEFAULT,
  LIQUID_GLASS_LIMITS,
  PRESETS,
  PRESET_DEFAULT,
  DRAG_DISTORTION_PRESETS,
  DRAG_DISTORTION_DEFAULT,
} from "./core/constants.js";
export type {
  DragReturnPreset,
  LiquidGlassLimit,
  LiquidGlassPreset,
  DragDistortionPreset,
} from "./core/constants.js";
