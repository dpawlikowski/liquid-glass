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

/** Minimum tint fill opacity (`--lg-opacity`) — near-invisible, barely-there glass. */
export declare const OPACITY_MIN: number;

/** Maximum tint fill opacity (`--lg-opacity`) — fully opaque, no see-through content. */
export declare const OPACITY_MAX: number;

/** Default oscillation period for the `pulse-*` transparency variants. */
export declare const PULSE_DURATION_DEFAULT: string;

/** Default swing (in `--lg-opacity` units) for the `pulse-*` transparency variants. */
export declare const PULSE_AMPLITUDE_DEFAULT: number;

/** Transition duration for `.liquid-glass--drag-only` switching between its flat and active states. */
export declare const DRAG_ONLY_TRANSITION: string;

/** Velocity-driven refraction boost applied to the SVG displacement scale while actively dragging. */
export declare const DRAG_REFRACTION_BOOST: number;

/** Easing/duration pair for one named drag-return feel. */
export interface DragReturnPreset {
  readonly easing: string;
  readonly duration: string;
}

/** Named easing/duration pairs for how a window snaps back into shape after a drag ends. */
export declare const DRAG_RETURN_PRESETS: {
  readonly bouncy: DragReturnPreset;
  readonly smooth: DragReturnPreset;
  readonly snappy: DragReturnPreset;
};

/** Default key into `DRAG_RETURN_PRESETS`. */
export declare const DRAG_RETURN_DEFAULT: keyof typeof DRAG_RETURN_PRESETS;

/** `{ min, max, step, default }` for one user-tunable range. */
export interface LiquidGlassLimit {
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly default: number;
}

/**
 * Single source of truth for every user-tunable range in the effect —
 * blur, refraction, saturation, opacity, and the drag-distortion strengths.
 * A consumer building its own settings UI should read min/max/step/default
 * from here rather than hard-coding separate numbers.
 */
export declare const LIQUID_GLASS_LIMITS: {
  readonly blur: LiquidGlassLimit;
  readonly refraction: LiquidGlassLimit;
  readonly saturate: LiquidGlassLimit;
  readonly opacity: LiquidGlassLimit;
  readonly dragSkew: LiquidGlassLimit;
  readonly dragCornerPull: LiquidGlassLimit;
  readonly dragScaleSensitivity: LiquidGlassLimit;
  readonly dragScaleMax: LiquidGlassLimit;
};

/** `{ blur, refraction, saturate, opacity }` combination for one named optical preset. */
export interface LiquidGlassPreset {
  readonly blur: number;
  readonly refraction: number;
  readonly saturate: number;
  readonly opacity: number;
}

/** Named combinations of blur/refraction/saturation/opacity — selecting one drives every optical value at once. */
export declare const PRESETS: {
  readonly vivid: LiquidGlassPreset;
  readonly subtle: LiquidGlassPreset;
  readonly vision: LiquidGlassPreset;
};

/** Default key into `PRESETS`. */
export declare const PRESET_DEFAULT: keyof typeof PRESETS;

/** `{ skew, cornerPull, scaleSensitivity, scaleMax }` combination for one named drag-distortion intensity. */
export interface DragDistortionPreset {
  readonly skew: number;
  readonly cornerPull: number;
  readonly scaleSensitivity: number;
  readonly scaleMax: number;
}

/**
 * Named intensities for the drag-time "liquid" distortion (skew + corner
 * pull + scale, layered together). `"none"` disables the stretch entirely;
 * `"elastic"` is the original, more pronounced "rubbery" squish; `"wild"`
 * exaggerates it further. Selecting one sets a starting point — the
 * individual skew/corner-pull/scale values can still be hand-tuned after.
 */
export declare const DRAG_DISTORTION_PRESETS: {
  readonly none: DragDistortionPreset;
  readonly subtle: DragDistortionPreset;
  readonly elastic: DragDistortionPreset;
  readonly wild: DragDistortionPreset;
};

/** Default key into `DRAG_DISTORTION_PRESETS`. */
export declare const DRAG_DISTORTION_DEFAULT: keyof typeof DRAG_DISTORTION_PRESETS;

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
