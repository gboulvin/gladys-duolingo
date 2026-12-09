// -----------------------------------------------------------------------------
// Scene actions: operations a scene author places in a scene. Declared in the
// manifest `scene_actions` and registered by index.js, keyed by `key`.
// Scene TRIGGERS are fired by the device (src/devices/profile.js).
// Throwing fails THIS action only; never fire a scene event from here (a scene
// bound to it would loop).
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { profile } from './devices/profile.js';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  // Read the profile now instead of waiting for the next poll, and hand the
  // fresh values to the following actions of the scene.
  async refresh_profile(gladys, { config, fetchImpl }) {
    logger.info('Scene action refresh_profile');
    const data = await profile.refresh(gladys, config, fetchImpl);
    return { streak: data.streak, goal_reached: data.goalReached, total_xp: data.totalXp };
  },
};
