import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { buildDiscoveredDevices, createPoller } from '../src/devices/index.js';
import { departureBoard, readDepartures } from '../src/devices/departureBoard.js';
import { normalizeConfig } from '../src/config.js';
import { departure, fakeFetch } from './helpers.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const config = normalizeConfig();

// Answer the API without network for the whole test.
const mockFetch = (t, departures) => t.mock.method(globalThis, 'fetch', fakeFetch(departures));

test('Gladys accepts the discovery payload, features carry every NOT NULL column', async (t) => {
  mockFetch(t);
  const gladys = createFakeGladys();
  const devices = await buildDiscoveredDevices(gladys, config);
  await gladys.publishDiscoveredDevices(devices);
  assert.equal(gladys.fake.discoveredDevices.length, 1);
  assert.match(devices[0].name, /Alexanderplatz/);
  for (const f of devices[0].features) {
    assert.ok(f.name && Number.isFinite(f.min) && Number.isFinite(f.max) && f.min <= f.max);
    assert.equal(f.read_only, true);
    assert.equal(f.has_feedback, false);
  }
});

test('the device falls back to the stop id when the name cannot be resolved', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => ({ ok: false, status: 503 }));
  const [device] = await buildDiscoveredDevices(createFakeGladys(), config);
  assert.match(device.name, /900100003/);
});

test('onPoll publishes the next departure, skipping a cancelled one', async (t) => {
  mockFetch(t, [
    departure({ min: 1, cancelled: true }),
    departure({ line: 'M4', min: 4, delay: 2 }),
  ]);
  const gladys = createFakeGladys();
  await departureBoard.onPoll(gladys, config);
  const states = Object.fromEntries(
    gladys.fake.states.map((s) => [s.device_feature_external_id, s.state ?? s.text]),
  );
  const values = Object.values(states);
  assert.ok(values.includes(6), 'minutes include the delay');
  assert.ok(values.some((v) => v === 'M4'));
});

test('onPoll fires delayed and cancelled triggers once per trip', async (t) => {
  mockFetch(t, [
    departure({ tripId: 'late', min: 5, delay: 7 }),
    departure({ tripId: 'gone', min: 6, cancelled: true }),
    departure({ tripId: 'fine', min: 7, delay: 1 }),
  ]);
  const gladys = createFakeGladys();
  await departureBoard.onPoll(gladys, config);
  await departureBoard.onPoll(gladys, config);
  const keys = gladys.fake.sceneEvents.map((e) => e.key);
  assert.deepEqual(keys.sort(), ['departure_cancelled', 'departure_delayed']);
  const delayed = gladys.fake.sceneEvents.find((e) => e.key === 'departure_delayed');
  const trigger = manifest.scene_triggers.find((x) => x.key === 'departure_delayed');
  const declared = [...trigger.fields, ...trigger.variables].map((f) => f.key);
  for (const key of Object.keys(delayed.data)) assert.ok(declared.includes(key), key);
});

test('readDepartures caches briefly unless forced', async (t) => {
  const fetchImpl = fakeFetch();
  const spy = t.mock.method(globalThis, 'fetch', fetchImpl);
  const cfg = normalizeConfig({ stop_id: '900000100001' });
  await readDepartures(cfg, { force: true });
  await readDepartures(cfg);
  assert.equal(spy.mock.callCount(), 1);
});

test('the poller applies the user interval', async (t) => {
  mockFetch(t);
  const gladys = createFakeGladys();
  const device = { external_id: departureBoard.deviceExternalId(gladys, config) };
  const poll = createPoller();
  assert.equal(await poll(gladys, device, config), true);
  assert.equal(await poll(gladys, device, config), false, 'second poll is not due');
  assert.equal(await poll(gladys, { external_id: 'other' }, config), false);
});

test('the connection test and the stop search answer in four languages', async (t) => {
  mockFetch(t);
  const gladys = createFakeGladys();
  for (const result of [
    await departureBoard.actions.test_connection(gladys, { config }),
    await departureBoard.actions.search_stops(gladys, { fields: { query: 'alex' } }),
  ]) {
    for (const lang of ['en', 'fr', 'de', 'es']) assert.ok(result[lang]);
  }
});
