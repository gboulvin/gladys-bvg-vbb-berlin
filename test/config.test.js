import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, DEFAULT_CONFIG, lineFilterList } from '../src/config.js';

test('normalizeConfig returns the defaults when called with no argument', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('normalizeConfig coerces numeric strings and clamps the minimums', () => {
  const config = normalizeConfig({
    walking_minutes: '4',
    poll_frequency: '10',
    delay_threshold: 0,
  });
  assert.equal(config.walking_minutes, 4);
  assert.equal(config.poll_frequency, 60);
  assert.equal(config.delay_threshold, 1);
});

test('normalizeConfig falls back on a blank stop and an unknown mode', () => {
  const config = normalizeConfig({ stop_id: '  ', products: 'rocket' });
  assert.equal(config.stop_id, DEFAULT_CONFIG.stop_id);
  assert.equal(config.products, 'all');
});

test('lineFilterList upper-cases and drops blanks', () => {
  assert.deepEqual(lineFilterList(normalizeConfig({ line_filter: 'u2, m4 ,,100' })), [
    'U2',
    'M4',
    '100',
  ]);
});
