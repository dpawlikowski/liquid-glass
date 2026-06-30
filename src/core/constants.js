/** Minimum allowed feDisplacementMap scale value. */
export const SCALE_MIN = 0;

/** Maximum allowed feDisplacementMap scale value — visually safe upper bound. */
export const SCALE_MAX = 25;

/**
 * Ratio between the animation's peak baseFrequency and its resting value.
 * 1.65 was tuned to give a noticeable but not jarring ripple without exceeding
 * the range where noise becomes unrecognisably chaotic.
 */
export const FREQUENCY_PEAK_RATIO = 1.65;

/**
 * The SVG filter region is extended beyond 100% so that displaced pixels at
 * the element's edges are not clipped by the filter bounding box.
 * A ±20% margin (yielding 140% total) covers the worst-case displacement at
 * SCALE_MAX without wasting GPU memory on most configurations.
 */
export const FILTER_REGION_MARGIN = "20%";
export const FILTER_REGION_SIZE   = "140%";

/** Default ID written to the injected <filter> element. */
export const DEFAULT_FILTER_ID = "liquid-glass-filter";

/** Default options used when a caller omits a field. */
export const FILTER_DEFAULTS = {
  id:            DEFAULT_FILTER_ID,
  baseFrequency: 0.008,
  numOctaves:    2,
  scale:         18,
  seed:          7,
  animate:       true,
  duration:      "7s",
};
