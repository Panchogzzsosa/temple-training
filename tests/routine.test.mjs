import assert from 'node:assert/strict';
import test from 'node:test';
import { exercises } from '../src/program.mjs';
import { canSkip, canUndo, preview, routineWeek, skip, slotFor, templates, undo } from '../src/routine.mjs';

const routine = { start: '2026-12-07', skips: [] };
const titles = (value, week) => routineWeek(value, week).map(item => [item.day, item.title]);

test('the week follows the PDF with Thursday free and the rest moved one day', () => {
  assert.deepEqual(titles(routine, '2026-12-07'), [
    [0, 'Pecho y hombro'], [1, 'Pierna completa'], [2, 'Espalda y bíceps'],
    [4, 'Hombro y trapecio'], [5, 'Pecho y tríceps'], [6, 'Pierna completa'],
  ]);
  assert.deepEqual(titles(routine, '2026-12-14'), titles(routine, '2026-12-07'));
  assert.equal(slotFor(routine, '2026-12-06'), null);
  const late = { ...routine, from: '2026-12-11' };
  assert.deepEqual(titles(late, '2026-12-07').map(([day]) => day), [4, 5, 6]);
  assert.equal(slotFor(late, '2026-12-11'), 'shoulders-traps');
});

test('skipping Tuesday moves every later session one day and spills into next week', () => {
  const moved = skip(routine, '2026-12-08');
  assert.deepEqual(titles(moved, '2026-12-07'), [
    [0, 'Pecho y hombro'], [2, 'Pierna completa'], [3, 'Espalda y bíceps'],
    [5, 'Hombro y trapecio'], [6, 'Pecho y tríceps'],
  ]);
  assert.equal(titles(moved, '2026-12-14')[0][1], 'Pierna completa');
  assert.deepEqual(preview(moved, '2026-12-09', 3).map(item => item.title),
    ['Pierna completa', 'Espalda y bíceps', 'Descanso']);
  assert.deepEqual(undo(moved), routine);
});

test('skips are refused on rest days, future days, or before a recorded session', () => {
  assert.ok(canSkip(routine, '2026-12-08', '2026-12-08', ['2026-12-07']));
  assert.ok(!canSkip(routine, '2026-12-10', '2026-12-11', []));
  assert.ok(!canSkip(routine, '2026-12-12', '2026-12-11', []));
  assert.ok(!canSkip(routine, '2026-12-08', '2026-12-09', ['2026-12-09']));
  const moved = skip(routine, '2026-12-08');
  assert.ok(!canSkip(moved, '2026-12-08', '2026-12-09', []));
  assert.ok(canUndo(moved, ['2026-12-07']));
  assert.ok(!canUndo(moved, ['2026-12-09']));
});

test('every routine exercise has a Spanish video and no session repeats an exercise id', () => {
  for (const template of Object.values(templates)) {
    const ids = template.exercises.map(({ id }) => id);
    assert.equal(new Set(ids).size, ids.length, template.title);
    ids.forEach(id => assert.match(exercises[id]?.video || '', /^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/, id));
  }
});
