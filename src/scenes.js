// -----------------------------------------------------------------------------
// Scene actions (manifest `scene_actions`). Triggers are fired by the poll, see
// src/devices/departureBoard.js. A scene action never fires a scene event
// itself: a scene bound to that event would loop through the integration.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { readDepartures } from './devices/departureBoard.js';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  // Read the board now and expose the next departure to the following actions
  // of the scene (e.g. a notification "bus 100 in 4 min").
  async refresh_departures(gladys, { fields, config }) {
    logger.info('Scene action refresh_departures');
    const wanted = String(fields.line ?? '')
      .trim()
      .toUpperCase();
    const all = await readDepartures(config, { force: true });
    const next = all.find((d) => !d.cancelled && (!wanted || d.line.toUpperCase() === wanted));
    return {
      found: next !== undefined,
      minutes: next?.minutes ?? -1,
      line: next?.line ?? '',
      direction: next?.direction ?? '',
      delay_minutes: next?.delay_minutes ?? 0,
    };
  },
};
