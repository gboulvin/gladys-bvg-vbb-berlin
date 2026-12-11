// -----------------------------------------------------------------------------
// Device type: DEPARTURE BOARD. One device per configured stop, read-only
// sensors refreshed by polling: minutes before the next departure, its line,
// its direction and its delay. Also fires the departure_delayed and
// departure_cancelled scene triggers when the poll sees such a departure.
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';
import { fetchDepartures, fetchStopName, searchStops } from '../vbb.js';

const DEVICE_TYPE = 'departure-board';
const logger = createLogger({ name: DEVICE_TYPE });

export const DEPARTURE_DELAYED_TRIGGER = 'departure_delayed';
export const DEPARTURE_CANCELLED_TRIGGER = 'departure_cancelled';

const FEATURE = {
  MINUTES: 'next-minutes',
  DELAY: 'next-delay',
  LINE: 'next-line',
  DIRECTION: 'next-direction',
};

// Trips already announced by a trigger, so a poll every minute does not fire
// the same delay again. Bounded: oldest entries are dropped first.
const announced = new Set();
const MAX_ANNOUNCED = 500;
function firstTime(key) {
  if (announced.has(key)) return false;
  announced.add(key);
  if (announced.size > MAX_ANNOUNCED) announced.delete(announced.values().next().value);
  return true;
}

// Last board read, shared with the scene action and the widget so a dashboard
// refresh does not hit the API again within a few seconds.
let cache = { key: '', at: 0, departures: [] };
const CACHE_MS = 20_000;

/** Departures of the configured stop (briefly cached). */
export async function readDepartures(config, { fetchImpl, force = false } = {}) {
  const key = `${config.stop_id}|${config.walking_minutes}|${config.line_filter}|${config.products}`;
  if (!force && cache.key === key && Date.now() - cache.at < CACHE_MS) {
    return cache.departures;
  }
  const departures = await fetchDepartures(config, fetchImpl);
  cache = { key, at: Date.now(), departures };
  return departures;
}

export const FEATURE_KEYS = FEATURE;

export function featureExternalIds(gladys, config) {
  const ids = gladys.externalIds(DEVICE_TYPE, config.stop_id);
  return Object.fromEntries(Object.entries(FEATURE).map(([k, v]) => [k, ids.feature(v)]));
}

const sensor = (ids, key, name, category, type, extra = {}) => ({
  name,
  external_id: ids.feature(key),
  category,
  type,
  min: 0,
  max: 0,
  read_only: true,
  has_feedback: false,
  keep_history: false,
  ...extra,
});

export const departureBoard = {
  key: DEVICE_TYPE,
  sceneTriggers: [DEPARTURE_DELAYED_TRIGGER, DEPARTURE_CANCELLED_TRIGGER],

  deviceExternalId(gladys, config) {
    return gladys.externalIds(DEVICE_TYPE, config.stop_id).device;
  },

  async buildDevice(gladys, config) {
    const ids = gladys.externalIds(DEVICE_TYPE, config.stop_id);
    const stopName = (await fetchStopName(config.stop_id)) ?? config.stop_id;
    const { TEXT } = DEVICE_FEATURE_TYPES.TEXT;
    return {
      name: `BVG / VBB — ${stopName}`,
      external_id: ids.device,
      // Gladys polls a device published with a `poll_frequency` (ms, one of
      // DEVICE_POLL_FREQUENCIES); the user's own interval is applied by the
      // poll dispatcher (createPoller in ./index.js).
      should_poll: true,
      poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
      features: [
        sensor(
          ids,
          FEATURE.MINUTES,
          'Next departure',
          DEVICE_FEATURE_CATEGORIES.DURATION,
          DEVICE_FEATURE_TYPES.DURATION.INTEGER,
          { unit: DEVICE_FEATURE_UNITS.MINUTES, max: 60 },
        ),
        sensor(
          ids,
          FEATURE.DELAY,
          'Delay of the next departure',
          DEVICE_FEATURE_CATEGORIES.DURATION,
          DEVICE_FEATURE_TYPES.DURATION.INTEGER,
          { unit: DEVICE_FEATURE_UNITS.MINUTES, min: -60, max: 600 },
        ),
        sensor(ids, FEATURE.LINE, 'Next line', DEVICE_FEATURE_CATEGORIES.TEXT, TEXT),
        sensor(ids, FEATURE.DIRECTION, 'Next direction', DEVICE_FEATURE_CATEGORIES.TEXT, TEXT),
      ],
    };
  },

  // Manifest actions (Configuration screen buttons).
  actions: {
    async test_connection(gladys, { config }) {
      const departures = await readDepartures(config, { force: true });
      return {
        en: `VBB API OK: ${departures.length} upcoming departures found.`,
        fr: `API VBB OK : ${departures.length} prochains départs trouvés.`,
        de: `VBB-API OK: ${departures.length} Abfahrten gefunden.`,
        es: `API de VBB OK: ${departures.length} salidas próximas encontradas.`,
      };
    },
    async search_stops(gladys, { fields }) {
      const stops = await searchStops(String(fields.query ?? '').trim());
      if (stops.length === 0) {
        return {
          en: 'No stop found.',
          fr: 'Aucun arrêt trouvé.',
          de: 'Keine Haltestelle gefunden.',
          es: 'No se encontró ninguna parada.',
        };
      }
      const list = stops.map((s) => `${s.name} = ${s.id}`).join(' ; ');
      return { en: list, fr: list, de: list, es: list };
    },
  },

  /** Publish the states and fire the triggers; `config` is the user config. */
  async onPoll(gladys, config) {
    const ids = gladys.externalIds(DEVICE_TYPE, config.stop_id);
    logger.info('Polling departures...');
    const departures = await readDepartures(config, { force: true });
    const next = departures.find((d) => !d.cancelled);
    const states = [];
    if (next) {
      states.push(
        { device_feature_external_id: ids.feature(FEATURE.MINUTES), state: next.minutes },
        { device_feature_external_id: ids.feature(FEATURE.DELAY), state: next.delay_minutes },
        { device_feature_external_id: ids.feature(FEATURE.LINE), text: next.line },
        {
          device_feature_external_id: ids.feature(FEATURE.DIRECTION),
          text: next.direction || '-',
        },
      );
    }
    if (states.length > 0) await gladys.publishStates(states);

    for (const d of departures) {
      const data = {
        device: ids.device,
        line: d.line,
        direction: d.direction,
        delay_minutes: d.delay_minutes,
        minutes: d.minutes,
      };
      if (d.cancelled && firstTime(`c|${d.trip_id}`)) {
        await gladys.publishSceneEvent(DEPARTURE_CANCELLED_TRIGGER, data);
      } else if (
        !d.cancelled &&
        d.delay_minutes >= config.delay_threshold &&
        firstTime(`d|${d.trip_id}`)
      ) {
        await gladys.publishSceneEvent(DEPARTURE_DELAYED_TRIGGER, data);
      }
    }
  },
};
