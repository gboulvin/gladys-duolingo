import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, DEFAULT_CONFIG } from '../src/config.js';

test('normalizeConfig returns the defaults when called with no argument', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('normalizeConfig trims the username and drops a leading @', () => {
  assert.equal(normalizeConfig({ username: '  @luis ' }).username, 'luis');
});

test('normalizeConfig coerces the poll frequency and falls back on garbage', () => {
  assert.equal(normalizeConfig({ poll_frequency: '600' }).poll_frequency, 600);
  assert.equal(normalizeConfig({ poll_frequency: 'abc' }).poll_frequency, 900);
});

test('an empty timezone falls back to UTC', () => {
  assert.equal(normalizeConfig({ timezone: '' }).timezone, 'UTC');
});
