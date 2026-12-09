import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import {
  DEVICE_BLUEPRINTS,
  buildDiscoveredDevices,
  createPoller,
  findBlueprintByDevice,
} from '../src/devices/index.js';
import {
  GOAL_REACHED_TRIGGER,
  STREAK_LOST_TRIGGER,
  profile,
  resetPrevious,
} from '../src/devices/profile.js';
import { normalizeConfig } from '../src/config.js';

const config = normalizeConfig({ username: 'Luis' });
const today = new Date().toISOString().slice(0, 10);
const daysAgo = (n) => new Date(Date.now() - n * 86_400_000).toISOString().slice(0, 10);

// Fake Duolingo answering with a streak ending on `endDate`.
const duolingo =
  (endDate, length = 10) =>
  async () => ({
    ok: true,
    json: async () => ({
      users: [
        { username: 'luis', totalXp: 500, streakData: { currentStreak: { length, endDate } } },
      ],
    }),
  });

beforeEach(() => resetPrevious());

test('no device is published until a username is configured', () => {
  assert.deepEqual(buildDiscoveredDevices(createFakeGladys(), normalizeConfig()), []);
});

test('Gladys accepts the discovery payload and every feature has its columns', async () => {
  const gladys = createFakeGladys();
  const devices = buildDiscoveredDevices(gladys, config);
  await gladys.publishDiscoveredDevices(devices);
  assert.equal(gladys.fake.discoveredDevices.length, DEVICE_BLUEPRINTS.length);
  for (const feature of devices.flatMap((d) => d.features)) {
    assert.ok(feature.name);
    assert.ok(Number.isFinite(feature.min) && Number.isFinite(feature.max));
    assert.ok(feature.min <= feature.max);
    assert.equal(typeof feature.read_only, 'boolean');
    assert.equal(typeof feature.has_feedback, 'boolean');
  }
});

test('the external id comes from the lowercase username and is case independent', () => {
  const gladys = createFakeGladys();
  const lower = profile.deviceExternalId(gladys, normalizeConfig({ username: 'luis' }));
  assert.equal(profile.deviceExternalId(gladys, config), lower);
  assert.equal(findBlueprintByDevice(gladys, { external_id: lower }, config), profile);
});

test('a refresh publishes the three states', async () => {
  const gladys = createFakeGladys();
  await profile.refresh(gladys, config, duolingo(today, 10));
  assert.deepEqual(
    gladys.fake.states.map((s) => s.state),
    [10, 1, 500],
  );
});

test('goal_reached fires on the change only, never on the first read', async () => {
  const gladys = createFakeGladys();
  await profile.refresh(gladys, config, duolingo(daysAgo(1)));
  await profile.refresh(gladys, config, duolingo(today, 11));
  await profile.refresh(gladys, config, duolingo(today, 11));
  assert.equal(gladys.fake.sceneEvents.length, 1);
  assert.equal(gladys.fake.sceneEvents[0].key, GOAL_REACHED_TRIGGER);
  assert.equal(gladys.fake.sceneEvents[0].data.streak, 11);
});

test('streak_lost fires when a live streak falls to zero', async () => {
  const gladys = createFakeGladys();
  await profile.refresh(gladys, config, duolingo(daysAgo(1), 7));
  await profile.refresh(gladys, config, duolingo(daysAgo(5), 7));
  assert.equal(gladys.fake.sceneEvents.length, 1);
  assert.equal(gladys.fake.sceneEvents[0].key, STREAK_LOST_TRIGGER);
  assert.equal(gladys.fake.sceneEvents[0].data.previous_streak, 7);
});

test('the test_connection action answers in four languages', async () => {
  const message = await profile.actions.test_connection(createFakeGladys(), {
    config,
    fetchImpl: duolingo(today),
  });
  for (const lang of ['en', 'fr', 'de', 'es']) assert.ok(message[lang]);
});

test('the poller applies the user interval by skipping polls', async (t) => {
  const gladys = createFakeGladys();
  const device = { external_id: profile.deviceExternalId(gladys, config) };
  let reads = 0;
  t.mock.method(profile, 'onPoll', async () => {
    reads += 1;
  });
  const poll = createPoller();
  assert.equal(await poll(gladys, device, config), true);
  assert.equal(await poll(gladys, device, config), false);
  assert.equal(reads, 1);
});
