export {
  injectLiquidGlassFilter,
  setLiquidGlassMotion,
  updateLiquidGlassFilter,
} from "./core/inject-filter.js";

/**
 * The default option values used by every filter function.
 * Import this to reference defaults in your own code without hard-coding them.
 *
 * @example
 * import { filterDefaults } from "liquid-glass";
 * setLiquidGlassMotion("my-filter", false, {
 *   baseFrequency: filterDefaults.baseFrequency
 * });
 */
export { FILTER_DEFAULTS as filterDefaults, SCALE_MIN, SCALE_MAX } from "./core/constants.js";
