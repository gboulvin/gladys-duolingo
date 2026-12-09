import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fetchProfile, parseProfile, dayInZone } from '../src/duolingo.js';

const now = new Date('2026-03-10T12:00:00Z');
const user = (endDate, length = 42) => ({
  username: 'luis',
  totalXp: 1234,
  currentCourseId: 'c1',
  courses: [{ id: 'c1', title: 'Spanish' }],
  streakData: { currentStreak: { length, endDate } },
});

test('a streak extended today means the daily goal is reached', () => {
  const p = parseProfile(user('2026-03-10'), { now });
  assert.deepEqual(p, {
    username: 'luis',
    streak: 42,
    goalReached: true,
    totalXp: 1234,
    course: 'Spanish',
  });
});

test('a streak extended yesterday is alive but the goal is not reached', () => {
  const p = parseProfile(user('2026-03-09'), { now });
  assert.equal(p.streak, 42);
  assert.equal(p.goalReached, false);
});

test('an older streak is lost', () => {
  assert.equal(parseProfile(user('2026-03-01'), { now }).streak, 0);
});

test('the time zone decides which day it is', () => {
  const late = new Date('2026-03-10T23:30:00Z');
  assert.equal(dayInZone(late, 'Asia/Tokyo'), '2026-03-11');
  assert.equal(dayInZone(late, 'Not/AZone'), '2026-03-10');
  assert.equal(
    parseProfile(user('2026-03-11'), { timezone: 'Asia/Tokyo', now: late }).goalReached,
    true,
  );
});

test('fetchProfile reads the public profile without touching the network', async () => {
  let called;
  const fetchImpl = async (url) => {
    called = url;
    return {
      ok: true,
      json: async () => ({ users: [user(new Date().toISOString().slice(0, 10))] }),
    };
  };
  const p = await fetchProfile({ username: 'lu is', timezone: 'UTC' }, fetchImpl);
  assert.match(called, /username=lu%20is/);
  assert.equal(p.totalXp, 1234);
});

test('fetchProfile fails clearly on no user, HTTP error and missing username', async () => {
  const empty = async () => ({ ok: true, json: async () => ({ users: [] }) });
  const down = async () => ({ ok: false, status: 503 });
  await assert.rejects(fetchProfile({ username: 'x' }, empty), /not found/);
  await assert.rejects(fetchProfile({ username: 'x' }, down), /HTTP 503/);
  await assert.rejects(fetchProfile({ username: '' }, empty), /No Duolingo username/);
});
