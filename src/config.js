// -----------------------------------------------------------------------------
// Integration configuration, filled in by the user from the manifest
// `config_schema`. This module provides defaults and normalizes the received
// object, so the rest of the code never has to deal with `undefined`.
// -----------------------------------------------------------------------------

// Defaults: they MUST stay consistent with the `default` values declared in the
// `config_schema` of the manifest.
export const DEFAULT_CONFIG = {
  username: '',
  // IANA time zone deciding when "today" starts for the daily goal.
  timezone: 'UTC',
  // Seconds between two reads of the Duolingo profile. Gladys polls at most
  // once a minute: slower intervals are applied by skipping polls.
  poll_frequency: 900,
};

/**
 * Merge the user config with the defaults.
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  const poll = Number(raw.poll_frequency ?? DEFAULT_CONFIG.poll_frequency);
  return {
    ...DEFAULT_CONFIG,
    ...raw,
    username: String(raw.username ?? DEFAULT_CONFIG.username)
      .trim()
      .replace(/^@/, ''),
    timezone: String(raw.timezone ?? '').trim() || DEFAULT_CONFIG.timezone,
    poll_frequency: Number.isFinite(poll) && poll > 0 ? poll : DEFAULT_CONFIG.poll_frequency,
  };
}
