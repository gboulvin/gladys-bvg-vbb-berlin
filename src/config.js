// -----------------------------------------------------------------------------
// Integration configuration, filled in by the user from the manifest
// `config_schema`. This module provides the defaults and normalizes the
// received object, so the rest of the code never deals with `undefined`.
// -----------------------------------------------------------------------------

// Defaults: they MUST stay consistent with the `default` values declared in the
// `config_schema` of the manifest (checked by test/manifest.test.js).
export const DEFAULT_CONFIG = {
  stop_id: '900100003', // Berlin Alexanderplatz (VBB stop id)
  walking_minutes: 0, // departures leaving sooner than this are ignored
  line_filter: '', // comma separated line names, empty = every line
  products: 'all', // 'all' | 'subway_suburban' | 'bus_tram'
  delay_threshold: 5, // minutes of delay that fire the departure_delayed trigger
  // Seconds between two reads. Gladys polls at most once a minute: slower
  // intervals are applied by skipping polls (see createPoller).
  poll_frequency: 120,
};

const num = (value, fallback) => {
  const n = Number(value ?? fallback);
  return Number.isFinite(n) ? n : fallback;
};

/**
 * Merge the user config with the defaults and force the types (a form may
 * send numbers as strings).
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  const stopId = String(raw.stop_id ?? '').trim();
  return {
    ...DEFAULT_CONFIG,
    ...raw,
    stop_id: stopId || DEFAULT_CONFIG.stop_id,
    walking_minutes: Math.max(0, num(raw.walking_minutes, DEFAULT_CONFIG.walking_minutes)),
    line_filter: String(raw.line_filter ?? DEFAULT_CONFIG.line_filter).trim(),
    products: ['all', 'subway_suburban', 'bus_tram'].includes(raw.products)
      ? raw.products
      : DEFAULT_CONFIG.products,
    delay_threshold: Math.max(1, num(raw.delay_threshold, DEFAULT_CONFIG.delay_threshold)),
    poll_frequency: Math.max(60, num(raw.poll_frequency, DEFAULT_CONFIG.poll_frequency)),
  };
}

/** Parse the `line_filter` setting into upper-cased line names. */
export function lineFilterList(config) {
  return config.line_filter
    .split(',')
    .map((line) => line.trim().toUpperCase())
    .filter(Boolean);
}
