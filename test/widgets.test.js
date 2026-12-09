import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { buildDiscoveredDevices } from '../src/devices/index.js';
import { PROGRESS_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { normalizeConfig } from '../src/config.js';

const gladys = createFakeGladys();
const config = normalizeConfig({ username: 'luis' });
const widget = WIDGETS[PROGRESS_WIDGET];
const today = new Date().toISOString().slice(0, 10);
const ok = async () => ({
  ok: true,
  json: async () => ({
    users: [
      {
        username: 'luis',
        totalXp: 5,
        courses: [{ id: 'a', title: 'Spanish' }],
        currentCourseId: 'a',
        streakData: { currentStreak: { length: 2, endDate: today } },
      },
    ],
  }),
});
const down = async () => ({ ok: false, status: 500 });
const get = (cfg, fetchImpl) => widget.get(gladys, { settings: {}, config: cfg, fetchImpl });

test('the content is valid as sent, also when Duolingo is down or unconfigured', async () => {
  for (const content of [
    await get(config, ok),
    await get(config, down),
    await get(normalizeConfig(), ok),
  ]) {
    assert.deepEqual(validateWidgetContent(content), []);
  }
});

test('the live tiles reference features the integration publishes', async () => {
  const ids = new Set(
    buildDiscoveredDevices(gladys, config).flatMap((d) => d.features.map((f) => f.external_id)),
  );
  const tiles = (await get(config, ok)).components.filter((c) => c.device_feature);
  assert.ok(tiles.length > 0);
  for (const tile of tiles) assert.ok(ids.has(tile.device_feature));
});

test('the refresh button is handled and answers a short toast', async () => {
  const { action } = (await get(config, ok)).components.find((c) => c.type === 'button');
  const toast = await widget.action(gladys, { actionKey: action.key, config, fetchImpl: ok });
  assert.ok(toast.en.length <= 200);
});

test('an unknown widget action fails', async () => {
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
