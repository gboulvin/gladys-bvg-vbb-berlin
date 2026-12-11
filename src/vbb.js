// -----------------------------------------------------------------------------
// Client of the public VBB transport.rest API (https://v6.vbb.transport.rest),
// which serves the BVG / VBB timetables of Berlin-Brandenburg. No account, no
// API key. `fetchImpl` is injectable so the tests never touch the network.
// -----------------------------------------------------------------------------

import { lineFilterList } from './config.js';

export const API_BASE = 'https://v6.vbb.transport.rest';
const TIMEOUT_MS = 10_000;

// Products of the API, grouped like the `products` setting.
const PRODUCT_GROUPS = {
  subway_suburban: ['subway', 'suburban'],
  bus_tram: ['bus', 'tram'],
};

async function getJson(path, params, fetchImpl) {
  const url = new URL(path, API_BASE);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, String(value));
  }
  const response = await fetchImpl(url, {
    headers: { 'User-Agent': 'gladys-bvg-vbb-berlin' },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) {
    throw new Error(`VBB API answered HTTP ${response.status}`);
  }
  return response.json();
}

/** Search stops by name: [{ id, name }]. */
export async function searchStops(query, fetchImpl = fetch) {
  const found = await getJson(
    '/locations',
    { query, results: 5, stops: true, addresses: false, poi: false },
    fetchImpl,
  );
  return found.filter((l) => l.type === 'stop' && l.id).map((l) => ({ id: l.id, name: l.name }));
}

/** Convert one API departure to the shape the integration uses. */
export function normalizeDeparture(raw, now = Date.now()) {
  const when = Date.parse(raw.when ?? raw.plannedWhen);
  const planned = Date.parse(raw.plannedWhen ?? raw.when);
  return {
    trip_id: raw.tripId ?? `${raw.line?.name}-${raw.plannedWhen}`,
    line: raw.line?.name ?? '?',
    product: raw.line?.product ?? '',
    direction: raw.direction ?? '',
    platform: raw.platform ?? '',
    cancelled: raw.cancelled === true,
    minutes: Math.max(0, Math.round((when - now) / 60_000)),
    delay_minutes: Math.round((raw.delay ?? (when - planned) / 1000) / 60),
    time: new Date(when).toISOString(),
  };
}

/**
 * Next departures of the configured stop, filtered by the user's settings
 * (walking time, lines, transport modes), soonest first.
 */
export async function fetchDepartures(config, fetchImpl = fetch, now = Date.now()) {
  const params = { duration: 60, results: 30 };
  const allowed = PRODUCT_GROUPS[config.products];
  for (const product of ['subway', 'suburban', 'bus', 'tram', 'ferry', 'express', 'regional']) {
    params[product] = !allowed || allowed.includes(product);
  }
  params.when = new Date(now + config.walking_minutes * 60_000).toISOString();
  const data = await getJson(
    `/stops/${encodeURIComponent(config.stop_id)}/departures`,
    params,
    fetchImpl,
  );
  const lines = lineFilterList(config);
  return (data.departures ?? [])
    .map((d) => normalizeDeparture(d, now))
    .filter((d) => lines.length === 0 || lines.includes(d.line.toUpperCase()))
    .sort((a, b) => Date.parse(a.time) - Date.parse(b.time));
}

/** Name of a stop, or `null` when it cannot be resolved. */
export async function fetchStopName(stopId, fetchImpl = fetch) {
  try {
    const stop = await getJson(`/stops/${encodeURIComponent(stopId)}`, {}, fetchImpl);
    return stop.name ?? null;
  } catch {
    return null;
  }
}
