/**
 * Single source of truth for every glass window in the demo.
 * App.jsx, ControlPanel, and initial reducer state all derive from this array.
 */
export const WINDOWS = [
  {
    key:        "hero",
    id:         "winHero",
    label:      "H",
    title:      "Hero window",
    floatDelay: "0s",
    enterDelay: "0ms",
  },
  {
    key:        "player",
    id:         "winPlayer",
    label:      "♪",
    title:      "Player window",
    floatDelay: "1.2s",
    enterDelay: "80ms",
  },
  {
    key:        "clock",
    id:         "winClock",
    label:      "◷",
    title:      "Clock window",
    floatDelay: "0.6s",
    enterDelay: "160ms",
  },
  {
    key:        "notif",
    id:         "winNotif",
    label:      "●",
    title:      "Notifications window",
    floatDelay: "1.8s",
    enterDelay: "240ms",
  },
];

/** Initial visibility map — all windows visible on load. */
export const INITIAL_VISIBILITY = Object.fromEntries(
  WINDOWS.map(w => [w.key, true])
);
