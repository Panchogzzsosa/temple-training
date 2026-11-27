import assert from 'node:assert/strict';
import test from 'node:test';
import { adaptProgram, createProgram, exercises } from '../src/program.mjs';

const beginner = {
  experience: 1,
  goal: 'muscle',
  days: [0, 2, 4],
  minutes: 45,
  equipment: ['machines', 'cable'],
  avoid: [],
};

test('an absolute beginner receives two evenly spaced beginner-friendly sessions', () => {
  const program = createProgram(beginner);
  assert.deepEqual(program.map(({ id, day }) => ({ id, day })), [
    { id: 'day-0', day: 0 },
    { id: 'day-4', day: 4 },
  ]);
  assert.ok(program.every(({ kind }) => kind === 'full'));
  assert.ok(program.every(session => session.exercises.every(entry => entry.sets === 1)));
  assert.ok(program[0].exercises.some(entry => entry.id === 'machine-press' && entry.rir === 4));
});

test('unavailable equipment and excluded exercise IDs cannot appear in a plan', () => {
  const program = createProgram({
    ...beginner,
    days: [4],
    equipment: ['dumbbells'],
    avoid: ['goblet-squat', 'plank'],
  });
  const work = program.flatMap(session => session.exercises);
  assert.ok(work.some(entry => entry.id === 'chair-squat'));
  assert.ok(work.some(entry => entry.id === 'dead-bug'));
  assert.ok(work.every(({ id }) => ['dumbbells', 'bodyweight'].includes(exercises[id].equipment)));
  assert.ok(!work.some(({ id }) => id === 'plank' || id === 'goblet-squat'));
});

test('short sessions keep the number of movements and sets manageable', () => {
  const [session] = createProgram({ ...beginner, days: [2], experience: 5, minutes: 15 });
  assert.equal(session.exercises.length, 3);
  assert.ok(session.exercises.every(entry => entry.sets === 1));
  assert.equal(session.minutes, 15);
});

test('advanced strength uses the selected equipment and longer rest', () => {
  const profile = { ...beginner, experience: 5, goal: 'strength', days: [6, 0, 2, 4], equipment: ['barbell'] };
  const program = createProgram(profile);
  assert.deepEqual(program.map(session => session.day), [0, 2, 4, 6]);
  assert.notEqual(program[0].kind, program[3].kind);
  const squat = program.flatMap(session => session.exercises).find(entry => entry.id === 'back-squat');
  assert.deepEqual(squat, { id: 'back-squat', sets: 4, min: 6, max: 8, rest: 150, rir: 2 });
});

test('upper and lower guides are specific and time-based work omits RIR', () => {
  const program = createProgram({ ...beginner, experience: 4, days: [0, 1, 3, 4] });
  const upper = program.find(session => session.kind === 'upper');
  const lower = program.find(session => session.kind === 'lower');
  assert.ok(upper.warmup.some(step => step.includes('escápulas')));
  assert.ok(!upper.warmup.some(step => step.includes('tobillos')));
  assert.ok(lower.warmup.some(step => step.includes('tobillos')));
  assert.ok(!lower.warmup.some(step => step.includes('escápulas')));
  const plank = lower.exercises.find(entry => entry.id === 'plank');
  assert.deepEqual([plank.min, plank.max, plank.rir], [15, 25, null]);
});

test('days are sorted and deduplicated, and missing days produce no program', () => {
  assert.deepEqual(createProgram(null), []);
  assert.deepEqual(createProgram({ ...beginner, days: ['1', -1, 7] }), []);
  assert.deepEqual(createProgram({ ...beginner, days: [4, 0, 4, 0] }).map(({ day }) => day), [0, 4]);
});

test('weekly check-in lightens a plan without changing identity or escalating on pain', () => {
  const profile = { ...beginner, experience: 4 };
  const program = createProgram(profile);
  const checkin = { completed: true, recovered: false, technique: true, pain: false };
  const light = adaptProgram(profile, program, checkin).program;
  assert.deepEqual(light.map(session => session.id), program.map(session => session.id));
  assert.ok(light.flatMap(session => session.exercises).some(entry => entry.rir === 4));
  assert.ok(light[0].exercises[0].sets < program[0].exercises[0].sets);
  assert.deepEqual(adaptProgram(profile, light, checkin).program, light);

  const pain = adaptProgram(profile, program, { completed: true, recovered: true, technique: true, pain: true });
  assert.equal(pain.program, program);
  assert.match(pain.reason, /dolor/);
  assert.equal(adaptProgram(profile, program, { completed: true, recovered: true, technique: true, pain: false }).program, program);
});
