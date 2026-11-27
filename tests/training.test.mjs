import assert from 'node:assert/strict';
import test from 'node:test';
import { createProgram } from '../src/program.mjs';
import { initialWeek, weekResults, weeklyProposal, weightAdvice } from '../src/training.mjs';

const profile = { experience: 2, goal: 'muscle', minutes: 40, days: [0, 2, 4],
  equipment: ['machines', 'cable'], avoid: [] };
const week = '2026-11-23';
const next = '2026-11-30';
const shown = createProgram(profile);
const set = { kg: 20, reps: 12, rir: 3, technique: true };
const item = { min: 8, max: 12, sets: 1, rir: 3 };
const exposure = { sets: [set], recovered: true, planned: 1 };

test('first calendar week starts today and excludes dates that already passed', () => {
  assert.deepEqual(initialWeek(profile, week, '2026-11-25').map(x => x.day), [2, 4]);
  assert.deepEqual(initialWeek(profile, week, '2026-11-28'), []);
});

test('an open week does not reduce frequency based on sessions that have not happened', () => {
  const proposal = weeklyProposal(profile, next, { [week]: shown }, {}, '2026-11-23');
  assert.equal(proposal.plan.length, 3);
  assert.equal(proposal.result.expected, 0);
  assert.equal(proposal.result.closed, false);
});

test('next week adapts to dates actually trained and lowers demand on fatigue', () => {
  const date = '2026-11-25T12:00:00';
  const sessions = {
    [week + '/' + shown[0].id]: { startedAt: date, completedAt: date, programComplete: true,
      recovered: false, sets: { 'leg-press': [{ ...set, at: date }] } },
    [week + '/' + shown[1].id]: { startedAt: date, completedAt: date, programComplete: true,
      recovered: false, sets: { 'leg-press': [{ ...set, at: date }] } },
  };
  const result = weekResults(week, shown, sessions, next);
  assert.equal(result.attended, 1);
  assert.deepEqual(result.accountDays, [2]);
  const proposal = weeklyProposal(profile, next, { [week]: shown }, sessions, next);
  assert.deepEqual(proposal.plan.map(x => x.day), [2]);
  assert.equal(proposal.plan[0].exercises[0].sets, 1);
  assert.equal(proposal.plan[0].exercises[0].rir, 4);
});

test('a short first week does not imply that the user can train fewer days', () => {
  const lateProfile = { ...profile, firstWeek: week, createdOn: '2026-11-27' };
  const previous = initialWeek(profile, week, lateProfile.createdOn);
  assert.equal(previous.length, 1);
  assert.equal(weeklyProposal(lateProfile, next, { [week]: previous }, {}, next).plan.length, 3);
});

test('two complete and recovered weeks restore one day at a time', () => {
  const prior = '2026-11-16';
  const plan = createProgram(profile, { limit: 1 });
  const id = plan[0].id;
  const makeLog = date => ({ startedAt: date, completedAt: date, programComplete: true,
    recovered: true, sets: { 'leg-press': [{ ...set, at: date }] } });
  const sessions = {
    [prior + '/' + id]: makeLog(prior + 'T12:00:00'),
    [week + '/' + id]: makeLog(week + 'T12:00:00'),
  };
  const proposal = weeklyProposal(profile, next, { [prior]: plan, [week]: plan }, sessions, next);
  assert.equal(proposal.plan.length, 2);
});

test('reports of pain exclude the recorded exercise from the next proposal', () => {
  const date = '2026-11-23T12:00:00';
  const sessions = { [week + '/' + shown[0].id]: { startedAt: date, completedAt: date, recovered: true,
    sets: { 'leg-press': [{ ...set, at: date, pain: true }] } } };
  const proposal = weeklyProposal(profile, next, { [week]: shown }, sessions, next);
  assert.ok(proposal.plan.length);
  assert.ok(proposal.plan.every(session => session.exercises.every(entry => entry.id !== 'leg-press')));
  assert.equal(weightAdvice([{ ...exposure, sets: [{ ...set, pain: true }] }], item, 2).kind, 'pain');
});

test('historical loads are suggested without guessing equipment jumps', () => {
  assert.deepEqual(weightAdvice([exposure], item), { kind: 'hold', kg: 20, lastKg: 20 });
  assert.equal(weightAdvice([exposure, exposure], item).kind, 'ready');
  assert.equal(weightAdvice([exposure, exposure], item, 2.5).kind, 'large-step');
  assert.deepEqual(weightAdvice([exposure, exposure], item, 2), { kind: 'increase', kg: 22, lastKg: 20 });
  const date = '2026-11-23';
  assert.equal(weightAdvice([{ ...exposure, date }, { ...exposure, date }], item, 2).kind, 'hold');
  const hard = { ...exposure, sets: [{ ...set, reps: 6, rir: 0 }] };
  const lighter = { ...exposure, sets: [{ ...set, kg: 18 }] };
  assert.deepEqual(weightAdvice([hard, lighter], item, 2), { kind: 'reduce', kg: 18, lastKg: 20 });
});
