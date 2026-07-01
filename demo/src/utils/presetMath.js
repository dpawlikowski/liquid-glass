/**
 * Pure preset-matching logic — shared between ControlPanel.jsx and tests.
 * No DOM, no React, no side-effects (kept separate from ControlPanel.jsx,
 * which is JSX and can't be imported directly by the plain `node --test`
 * runner used in tests/).
 */

/**
 * Returns the preset key whose values exactly match `values`, or null.
 * Used so a preset <select> can reflect the sliders' actual current values
 * instead of just remembering the last-picked label — without this,
 * hand-tuning one slider after picking e.g. "Elastic" left the select still
 * reading "Elastic" even though the values no longer matched it.
 *
 * @param {Record<string, number>} values
 * @param {Record<string, Record<string, number>>} presets
 * @returns {string | null}
 */
export function matchPreset(values, presets) {
  for (const key of Object.keys(presets)) {
    const preset = presets[key];
    if (Object.keys(preset).every((k) => preset[k] === values[k])) return key;
  }
  return null;
}
