// -----------------------------------------------------------------------------
// Duolingo client: reads the PUBLIC profile of a user (no password, no token).
// Cloud only: Duolingo has no local API.
// -----------------------------------------------------------------------------

const PROFILE_URL = 'https://www.duolingo.com/2017-06-30/users';
const FIELDS = 'username,streak,streakData,totalXp,courses,currentCourseId';

/**
 * Calendar day (YYYY-MM-DD) of an instant in a time zone. An invalid zone
 * falls back to UTC rather than breaking every poll.
 */
export function dayInZone(date, timeZone) {
  try {
    return dayFormatter(timeZone).format(date);
  } catch {
    return UTC_DAY.format(date);
  }
}

// Each Intl.DateTimeFormat holds native memory the GC does not see: build one
// per time zone, then reuse it. An invalid zone still throws, and is not cached.
const UTC_DAY = new Intl.DateTimeFormat('en-CA', { timeZone: 'UTC' });
const dayFormatters = new Map();

function dayFormatter(timeZone) {
  let formatter = dayFormatters.get(timeZone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat('en-CA', { timeZone });
    dayFormatters.set(timeZone, formatter);
  }
  return formatter;
}

/**
 * Turn the raw profile into what the integration publishes.
 *
 * The streak counts only while it was extended today or yesterday: Duolingo
 * keeps the old length in the profile after a miss. The daily goal is reached
 * when the streak was extended today.
 */
export function parseProfile(user, { timezone = 'UTC', now = new Date() } = {}) {
  const today = dayInZone(now, timezone);
  const yesterday = dayInZone(new Date(now.getTime() - 24 * 3600 * 1000), timezone);
  const current = user.streakData?.currentStreak;
  const length = Number(current?.length ?? user.streak ?? 0) || 0;
  const endDate = current?.endDate ?? null;
  const goalReached = endDate === today;
  // Without streakData we can only trust the plain `streak` field.
  const alive = endDate ? goalReached || endDate === yesterday : length > 0;
  const courses = Array.isArray(user.courses) ? user.courses : [];
  const course = courses.find((c) => c.id === user.currentCourseId) ?? courses[0];
  return {
    username: user.username,
    streak: alive ? length : 0,
    goalReached,
    totalXp: Number(user.totalXp) || 0,
    course: course?.title ?? null,
  };
}

/**
 * Fetch and parse the profile of `config.username`.
 * `fetchImpl` is injectable so the tests never touch the network.
 */
export async function fetchProfile(config, fetchImpl = fetch) {
  if (!config.username) {
    throw new Error('No Duolingo username configured');
  }
  const url = `${PROFILE_URL}?username=${encodeURIComponent(config.username)}&fields=${FIELDS}`;
  const response = await fetchImpl(url, {
    headers: { 'User-Agent': 'gladys-duolingo-integration', Accept: 'application/json' },
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) {
    throw new Error(`Duolingo answered HTTP ${response.status}`);
  }
  const { users } = await response.json();
  if (!Array.isArray(users) || users.length === 0) {
    throw new Error(`Duolingo user "${config.username}" not found`);
  }
  return parseProfile(users[0], { timezone: config.timezone });
}
