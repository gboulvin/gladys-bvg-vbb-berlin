import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { normalizeConfig } from '../src/config.js';
import { departure, fakeFetch } from './helpers.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const config = normalizeConfig();
const declared = manifest.scene_actions
  .find((a) => a.key === 'refresh_departures')
  .outputs.map((o) => o.key);

test('refresh_departures returns the next departure, filtered by line, with declared outputs only', async (t) => {
  t.mock.method(
    globalThis,
    'fetch',
    fakeFetch([
      departure({ line: 'U2', min: 3 }),
      departure({ line: 'M4', min: 6, delay: 2, direction: 'Zoo' }),
    ]),
  );
  const gladys = createFakeGladys();
  const any = await SCENE_ACTIONS.refresh_departures(gladys, { fields: {}, config });
  assert.equal(any.line, 'U2');
  const m4 = await SCENE_ACTIONS.refresh_departures(gladys, { fields: { line: 'm4' }, config });
  assert.deepEqual([m4.found, m4.line, m4.minutes, m4.delay_minutes], [true, 'M4', 8, 2]);
  for (const key of Object.keys(m4)) assert.ok(declared.includes(key), key);
  assert.equal(gladys.fake.sceneEvents.length, 0, 'an action never fires a scene event');
});

test('refresh_departures reports "not found" through its output, not an error', async (t) => {
  t.mock.method(globalThis, 'fetch', fakeFetch([]));
  const out = await SCENE_ACTIONS.refresh_departures(createFakeGladys(), { fields: {}, config });
  assert.equal(out.found, false);
});
