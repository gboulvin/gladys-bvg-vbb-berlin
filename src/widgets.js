// -----------------------------------------------------------------------------
// Dashboard widget: the next departures of the configured stop. Declarative
// content (no HTML): the core renders it with its own theme and translations.
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { featureExternalIds, readDepartures } from './devices/departureBoard.js';

const logger = createLogger({ name: 'widgets' });

export const NEXT_DEPARTURES_WIDGET = 'next_departures';
const REFRESH_ACTION = 'refresh';
const MAX_ITEMS = 8; // card-list `list` display holds 8 rows

const text = (en, fr, de, es) => ({ en, fr, de, es });

function badge(departure) {
  if (departure.cancelled) {
    return { text: '✕', color: WIDGET_COLORS.DANGER };
  }
  const delayed = departure.delay_minutes >= 1;
  return {
    text: `${departure.minutes} min`,
    color: delayed ? WIDGET_COLORS.WARNING : WIDGET_COLORS.SUCCESS,
  };
}

function subtitle(departure) {
  if (departure.cancelled) {
    return text('Cancelled', 'Supprimé', 'Fällt aus', 'Cancelado');
  }
  const delay = departure.delay_minutes;
  return delay >= 1
    ? text(
        `+${delay} min late`,
        `+${delay} min de retard`,
        `+${delay} min verspätet`,
        `+${delay} min de retraso`,
      )
    : text('On time', 'À l’heure', 'Pünktlich', 'Puntual');
}

export const WIDGETS = {
  [NEXT_DEPARTURES_WIDGET]: {
    async get(gladys, { config }) {
      logger.debug(`onWidgetGet <- ${NEXT_DEPARTURES_WIDGET}`);
      const ids = featureExternalIds(gladys, config);
      const components = [
        {
          type: 'value',
          label: text('Next', 'Prochain', 'Nächste', 'Próxima'),
          icon: 'clock',
          device_feature: ids.MINUTES,
        },
        {
          type: 'value',
          label: text('Line', 'Ligne', 'Linie', 'Línea'),
          icon: 'navigation',
          device_feature: ids.LINE,
        },
      ];
      try {
        const departures = (await readDepartures(config)).slice(0, MAX_ITEMS);
        components.push({
          type: 'card-list',
          display: 'list',
          items: departures.map((d) => ({
            title: `${d.line} → ${d.direction}`.slice(0, 60),
            subtitle: subtitle(d),
            badge: badge(d),
          })),
        });
      } catch (err) {
        logger.error('Widget: departures unavailable', err);
        components.push({
          type: 'status',
          items: [
            {
              label: text('VBB API', 'API VBB', 'VBB-API', 'API de VBB'),
              value: text('Unavailable', 'Indisponible', 'Nicht erreichbar', 'No disponible'),
              icon: 'wifi-off',
              color: WIDGET_COLORS.DANGER,
            },
          ],
        });
      }
      components.push({
        type: 'button',
        label: text('Refresh', 'Actualiser', 'Aktualisieren', 'Actualizar'),
        icon: 'refresh-cw',
        style: 'secondary',
        action: { key: REFRESH_ACTION },
      });
      return { ttl_seconds: 60, components };
    },

    async action(gladys, { actionKey, config }) {
      logger.info(`onWidgetAction <- ${NEXT_DEPARTURES_WIDGET}.${actionKey}`);
      if (actionKey === REFRESH_ACTION) {
        await readDepartures(config, { force: true });
        return text(
          'Departures refreshed.',
          'Départs actualisés.',
          'Abfahrten aktualisiert.',
          'Salidas actualizadas.',
        );
      }
      throw new Error(`Unknown widget action: ${actionKey}`);
    },
  },
};

/** Ask the core to re-pull every widget now (config changed, reconnection). */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
