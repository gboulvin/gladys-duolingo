// -----------------------------------------------------------------------------
// Device type: DUOLINGO PROFILE. Read-only sensors (streak, daily goal, XP)
// refreshed by polling the public Duolingo profile.
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';
import { fetchProfile } from '../duolingo.js';

const DEVICE_TYPE = 'duolingo-profile';
const logger = createLogger({ name: DEVICE_TYPE });

// Scene triggers fired by this device (declared in the manifest).
export const GOAL_REACHED_TRIGGER = 'goal_reached';
export const STREAK_LOST_TRIGGER = 'streak_lost';

export const FEATURE = { STREAK: 'streak', GOAL: 'goal-reached', XP: 'total-xp' };

// Last published values, to fire a trigger only on a CHANGE (never on the
// first read after a start, which would replay an old event).
let previous = null;

export function resetPrevious() {
  previous = null;
}

// The unique platform id is the Duolingo username (lowercase): it is what
// identifies the account, and it does not change between reads.
const platformId = (config) => config.username.toLowerCase();

export const profile = {
  key: DEVICE_TYPE,

  deviceExternalId(gladys, config) {
    return config.username ? gladys.externalIds(DEVICE_TYPE, platformId(config)).device : null;
  },

  buildDevice(gladys, config) {
    const ids = gladys.externalIds(DEVICE_TYPE, platformId(config));
    return {
      name: `Duolingo (${config.username})`,
      external_id: ids.device,
      should_poll: true,
      poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
      features: [
        {
          name: 'Day streak',
          external_id: ids.feature(FEATURE.STREAK),
          category: DEVICE_FEATURE_CATEGORIES.UNKNOWN,
          type: DEVICE_FEATURE_TYPES.SENSOR.INTEGER,
          unit: DEVICE_FEATURE_UNITS.DAYS,
          min: 0,
          max: 100000,
          read_only: true,
          has_feedback: false,
          keep_history: true,
        },
        {
          name: 'Daily goal reached',
          external_id: ids.feature(FEATURE.GOAL),
          category: DEVICE_FEATURE_CATEGORIES.UNKNOWN,
          type: DEVICE_FEATURE_TYPES.SENSOR.BINARY,
          min: 0,
          max: 1,
          read_only: true,
          has_feedback: false,
          keep_history: true,
        },
        {
          name: 'Total XP',
          external_id: ids.feature(FEATURE.XP),
          category: DEVICE_FEATURE_CATEGORIES.UNKNOWN,
          type: DEVICE_FEATURE_TYPES.SENSOR.INTEGER,
          min: 0,
          max: 100000000,
          read_only: true,
          has_feedback: false,
          keep_history: true,
        },
      ],
    };
  },

  // Manifest actions (buttons of the Configuration screen).
  actions: {
    async test_connection(gladys, { config, fetchImpl }) {
      const data = await fetchProfile(config, fetchImpl);
      return {
        en: `Connected: ${data.username}, ${data.streak}-day streak.`,
        fr: `Connecté : ${data.username}, série de ${data.streak} jours.`,
        de: `Verbunden: ${data.username}, Serie von ${data.streak} Tagen.`,
        es: `Conectado: ${data.username}, racha de ${data.streak} días.`,
      };
    },
  },

  /**
   * Read the profile, publish the states and fire the triggers.
   * Resolves the data read, so a scene action or a widget can reuse it.
   */
  async refresh(gladys, config, fetchImpl) {
    const ids = gladys.externalIds(DEVICE_TYPE, platformId(config));
    const data = await fetchProfile(config, fetchImpl);
    logger.info(`Read: streak ${data.streak}, goal ${data.goalReached}, XP ${data.totalXp}`);
    await gladys.publishStates([
      { device_feature_external_id: ids.feature(FEATURE.STREAK), state: data.streak },
      { device_feature_external_id: ids.feature(FEATURE.GOAL), state: data.goalReached ? 1 : 0 },
      { device_feature_external_id: ids.feature(FEATURE.XP), state: data.totalXp },
    ]);
    const before = previous;
    previous = data;
    if (before) {
      if (data.goalReached && !before.goalReached) {
        await gladys.publishSceneEvent(GOAL_REACHED_TRIGGER, {
          device: ids.device,
          streak: data.streak,
          total_xp: data.totalXp,
        });
      }
      if (before.streak > 0 && data.streak === 0) {
        await gladys.publishSceneEvent(STREAK_LOST_TRIGGER, {
          device: ids.device,
          previous_streak: before.streak,
        });
      }
    }
    return data;
  },

  async onPoll(gladys, config) {
    await profile.refresh(gladys, config);
  },

  sceneTriggers: [GOAL_REACHED_TRIGGER, STREAK_LOST_TRIGGER],
};
