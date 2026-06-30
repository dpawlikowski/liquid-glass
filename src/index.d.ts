/**
 * Options accepted by `injectLiquidGlassFilter` and `updateLiquidGlassFilter`.
 */
export interface FilterOptions {
  /**
   * The HTML `id` attribute written to the `<filter>` element.
   * Must be unique per page; used to reference the filter via `url("#id")`.
   * @default filterDefaults.id
   */
  id?: string;

  /**
   * SVG `feTurbulence` baseFrequency — controls the spatial scale of the noise.
   * Lower → larger, smoother waves.  Higher → finer, more chaotic distortion.
   * @default filterDefaults.baseFrequency
   */
  baseFrequency?: number;

  /**
   * Number of fractal noise octaves.  More octaves add detail but cost GPU.
   * @default filterDefaults.numOctaves
   */
  numOctaves?: number;

  /**
   * `feDisplacementMap` scale — how strongly the noise displaces pixels.
   * Clamped to [`SCALE_MIN`, `SCALE_MAX`] internally.
   * @default filterDefaults.scale
   */
  scale?: number;

  /**
   * Noise seed.  Different seeds produce visually distinct patterns.
   * @default filterDefaults.seed
   */
  seed?: number;

  /**
   * Whether to animate `baseFrequency` over time.
   * Automatically disabled when `prefers-reduced-motion: reduce` is set.
   * @default filterDefaults.animate
   */
  animate?: boolean;

  /**
   * Duration of one animation cycle (CSS `<time>` string, e.g. `"7s"`).
   * Only used when `animate` is `true`.
   * @default filterDefaults.duration
   */
  duration?: string;
}

/**
 * Options accepted by `setLiquidGlassMotion`.
 * A subset of `FilterOptions` — only animation-related fields are read.
 */
export interface MotionOptions {
  /** Resting frequency restored when motion is disabled. @default filterDefaults.baseFrequency */
  baseFrequency?: number;
  /** Duration of one animation cycle. @default filterDefaults.duration */
  duration?: string;
}

/**
 * The default values used by every filter function.
 * Import this to avoid hard-coding defaults in your own code.
 */
export declare const filterDefaults: {
  readonly id:            string;
  readonly baseFrequency: number;
  readonly numOctaves:    number;
  readonly scale:         number;
  readonly seed:          number;
  readonly animate:       boolean;
  readonly duration:      string;
};

/** Minimum allowed `feDisplacementMap` scale value. */
export declare const SCALE_MIN: number;

/** Maximum allowed `feDisplacementMap` scale value. */
export declare const SCALE_MAX: number;

/**
 * Injects the SVG filter into `document.body` and returns the `<filter>` element.
 * Idempotent — calling it again with the same `id` updates the filter in-place.
 *
 * Call once at application startup.
 */
export function injectLiquidGlassFilter(options?: FilterOptions): SVGFilterElement;

/**
 * Updates parameters of an existing filter without re-injecting it.
 * Returns `null` when no filter with the given `id` exists.
 */
export function updateLiquidGlassFilter(
  id?: string,
  options?: FilterOptions,
): SVGFilterElement | null;

/**
 * Enables or disables the `baseFrequency` animation on an existing filter.
 * Disabling resets `baseFrequency` to its resting value to prevent a jarring
 * jump if animation is later re-enabled.
 * Returns `null` when no filter with the given `id` exists.
 */
export function setLiquidGlassMotion(
  id?: string,
  enabled?: boolean,
  options?: MotionOptions,
): SVGFilterElement | null;
