import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { buildDiscoveredDevices } from '../src/devices/index.js';
import { NEXT_DEPARTURES_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { normalizeConfig } from '../src/config.js';
import { departure, fakeFetch } from './helpers.js';

const gladys = createFakeGladys();
const widget = WIDGETS[NEXT_DEPARTURES_WIDGET];
const get = (stop) =>
  widget.get(gladys, {
    settings: {},
    language: 'en',
    units: 'metric',
    config: normalizeConfig({ stop_id: stop }),
  });

test('the content is valid, lists the departures and references published features', async (t) => {
  t.mock.method(
    globalThis,
    'fetch',
    fakeFetch([
      departure({ min: 3 }),
      departure({ line: 'M4', min: 5, delay: 4 }),
      departure({ line: '100', min: 8, cancelled: true }),
    ]),
  );
  const content = await get('w-1');
  assert.deepEqual(validateWidgetContent(content), []);
  const list = content.components.find((c) => c.type === 'card-list');
  assert.equal(list.items.length, 3);
  assert.equal(list.items.find((i) => i.title.startsWith('M4')).badge.color, 'warning');
  const devices = await buildDiscoveredDevices(gladys, normalizeConfig({ stop_id: 'w-1' }));
  const ids = new Set(devices.flatMap((d) => d.features.map((f) => f.external_id)));
  for (const tile of content.components.filter((c) => c.device_feature)) {
    assert.ok(ids.has(tile.device_feature));
  }
});

test('an API failure renders a valid error status, not an exception', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => ({ ok: false, status: 502 }));
  const content = await get('w-2');
  assert.deepEqual(validateWidgetContent(content), []);
  assert.ok(content.components.some((c) => c.type === 'status'));
});

test('the refresh button answers a short toast; unknown actions fail', async (t) => {
  t.mock.method(globalThis, 'fetch', fakeFetch());
  const config = normalizeConfig();
  const toast = await widget.action(gladys, {
    actionKey: 'refresh',
    params: {},
    settings: {},
    config,
  });
  assert.ok(toast.en.length <= 200);
  await assert.rejects(
    widget.action(gladys, { actionKey: 'nope', config }),
    /Unknown widget action/,
  );
});

test('refreshWidgets nudges every widget', () => {
  const fresh = createFakeGladys();
  refreshWidgets(fresh);
  assert.deepEqual(fresh.fake.widgetRefreshes, Object.keys(WIDGETS));
});
