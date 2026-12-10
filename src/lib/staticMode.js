/**
 * One build flag decides how the house is wired.
 *
 * On Base44 the app talks to its own backend: functions, entities and login all
 * live there. A static host (GitHub Pages) has none of that, so the build sets
 * VITE_STATIC_MODE=1 and the app keeps only what a plain file server can do:
 * film data through the published API, and a watchlist kept in the browser.
 */
const flag = String(import.meta.env.VITE_STATIC_MODE ?? '').toLowerCase();

export const STATIC_MODE = flag === '1' || flag === 'true' || flag === 'yes';

/** Absolute origin of the app's API, needed once the site is served elsewhere. */
export const API_BASE = import.meta.env.VITE_API_BASE || '';