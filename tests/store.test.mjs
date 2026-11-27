import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyState, loadState, saveState, localDate, monday, offsetDate, readSet,
  volume, adherence, increaseCandidate } from '../src/store.mjs';

test('profile, week and session drafts round-trip under a versioned key', () => {
  const records = new Map();
  const storage = { getItem: key => records.get(key), setItem: (key, value) => records.set(key, value) };
  const state = emptyState();
  state.sessions['2026-11-23/day-0'] = { sets: { row: [{ kg: 0, reps: 12 }] } };
  saveState(state, storage);
  assert.deepEqual(loadState(storage), state);
  assert.throws(() => loadState({ getItem: () => '{"version":2}' }));
});

test('set validation distinguishes 0 kg, empty loads and timed exercises', () => {
  const weighted = readSet(new Map([['amount', '12'], ['kg', '0'], ['rir', '2']]), false, true);
  const bodyweight = readSet(new Map([['amount', '10'], ['rir', '']]), false, false);
  const timed = readSet(new Map([['amount', '25']]), true, false);
  assert.equal(weighted.kg, 0);
  assert.equal(bodyweight.kg, null);
  assert.equal(timed.reps, null);
  assert.equal(timed.seconds, 25);
  assert.equal(readSet(new Map([['amount', '2.5']]), true, false), null);
  assert.equal(volume([weighted, bodyweight, timed, { reps: 8, kg: 12.5 }]), 100);
});

test('progression needs two complete, recovered exposures at the same load', () => {
  const data = { recovered: true, planned: 2, sets: [
    { kg: 20, reps: 12, rir: 3, technique: true }, { kg: 20, reps: 12, rir: 2, technique: true },
  ] };
  const target = { sets: 2, max: 12 };
  assert.equal(increaseCandidate([data, data], target), 20);
  assert.equal(increaseCandidate([data], target), null);
  assert.equal(increaseCandidate([data, { ...data, recovered: false }], target), null);
  assert.equal(increaseCandidate([data, { ...data, sets: data.sets.slice(0, 1) }], target), null);
  assert.equal(increaseCandidate([data, data], { ...target, max: 15 }), null);
});

test('rest days and the current uncompleted date do not break a planned streak', () => {
  const weeks = { '2026-11-23': [{ day: 0, id: 'a' }, { day: 3, id: 'b' }] };
  const sessions = { '2026-11-23/a': { completedAt: '2026-11-23T07:00:00Z' } };
  assert.deepEqual(adherence(weeks, sessions, '2026-11-26'), { planned: 2, completed: 1, streak: 1, best: 1 });
  assert.deepEqual(adherence(weeks, sessions, '2026-11-27'), { planned: 2, completed: 1, streak: 0, best: 1 });
  assert.equal(localDate(new Date(2026, 11, 1, 12)), '2026-12-01');
  assert.equal(monday(new Date(2026, 11, 1, 12)), '2026-11-30');
  assert.equal(offsetDate('2026-12-31', 1), '2027-01-01');
});
