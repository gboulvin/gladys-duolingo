import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { resetPrevious } from '../src/devices/profile.js';
import { normalizeConfig } from '../src/config.js';

test('refresh_profile returns the declared outputs', async () => {
  resetPrevious();
  const today = new Date().toISOString().slice(0, 10);
  const fetchImpl = async () => ({
    ok: true,
    json: async () => ({
      users: [
        {
          username: 'luis',
          totalXp: 99,
          streakData: { currentStreak: { length: 3, endDate: today } },
        },
      ],
    }),
  });
  const out = await SCENE_ACTIONS.refresh_profile(createFakeGladys(), {
    fields: {},
    config: normalizeConfig({ username: 'luis' }),
    fetchImpl,
  });
  assert.deepEqual(out, { streak: 3, goal_reached: true, total_xp: 99 });
});

test('refresh_profile fails when the username is missing', async () => {
  await assert.rejects(
    SCENE_ACTIONS.refresh_profile(createFakeGladys(), { fields: {}, config: normalizeConfig() }),
    /No Duolingo username/,
  );
});
