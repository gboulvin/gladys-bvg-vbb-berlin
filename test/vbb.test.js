import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fetchDepartures, searchStops, fetchStopName } from '../src/vbb.js';
import { normalizeConfig } from '../src/config.js';
import { NOW, departure, fakeFetch } from './helpers.js';

test('fetchDepartures filters by line, sorts, and computes minutes and delay', async () => {
  const fetchImpl = fakeFetch([
    departure({ line: 'M4', min: 9 }),
    departure({ line: 'U2', min: 5, delay: 3 }),
    departure({ line: 'U2', min: 2 }),
  ]);
  const all = await fetchDepartures(normalizeConfig(), fetchImpl, NOW);
  assert.deepEqual(
    all.map((d) => d.minutes),
    [2, 8, 9],
  );
  assert.equal(all[1].delay_minutes, 3);
  const onlyU2 = await fetchDepartures(normalizeConfig({ line_filter: 'u2' }), fetchImpl, NOW);
  assert.equal(onlyU2.length, 2);
});

test('the transport modes setting is sent to the API', async () => {
  const fetchImpl = fakeFetch();
  await fetchDepartures(normalizeConfig({ products: 'bus_tram' }), fetchImpl, NOW);
  const params = fetchImpl.calls[0].searchParams;
  assert.equal(params.get('bus'), 'true');
  assert.equal(params.get('subway'), 'false');
});

test('searchStops keeps only stops; fetchStopName resolves or returns null', async () => {
  assert.deepEqual(await searchStops('alex', fakeFetch()), [
    { id: '900100003', name: 'S+U Alexanderplatz' },
  ]);
  assert.equal(await fetchStopName('900100003', fakeFetch()), 'S+U Alexanderplatz');
  const failing = async () => ({ ok: false, status: 500 });
  assert.equal(await fetchStopName('1', failing), null);
  await assert.rejects(searchStops('x', failing), /HTTP 500/);
});
