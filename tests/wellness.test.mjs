import assert from 'node:assert/strict';
import { test } from 'node:test';
import { localDate } from '../src/store.mjs';
import { isWellnessDate, wellnessSummary, wellnessValues } from '../src/wellness.mjs';

test('validates local calendar dates without UTC conversion', () => {
  assert.equal(localDate(new Date(2024, 1, 29, 23, 59)), '2024-02-29');
  assert.equal(isWellnessDate('2024-02-29', '2024-03-01'), true);
  assert.equal(isWellnessDate('2025-02-29', '2025-03-05'), false);
  assert.equal(isWellnessDate('2025-03-02', '2025-03-01'), false);
  assert.equal(isWellnessDate('2025-03-01x', '2025-03-01'), false);
});

test('validates meal amounts, zero, precision and body measurements', () => {
  assert.deepEqual(wellnessValues('meal', { food: ' Arroz ', portion: '1 taza', calories: '0', protein: '3.2' }),
    { food: 'Arroz', portion: '1 taza', calories: 0, protein: 3.2 });
  assert.equal(wellnessValues('meal', { food: '   ', calories: 10 }), null);
  assert.equal(wellnessValues('meal', { food: 'Avena', calories: Infinity }), null);
  assert.equal(wellnessValues('meal', { food: 'Avena', calories: 100, protein: 2.22 }), null);
  assert.equal(wellnessValues('body', {}), null);
  assert.deepEqual(wellnessValues('body', { waist: '85.5', hips: '' }), { waist: 85.5 });
  assert.equal(wellnessValues('cardio', { activity: 'Caminata', minutes: '0' }), null);
  assert.equal(wellnessValues('cardio', { activity: 'Desconocida', minutes: 20 }), null);
  assert.deepEqual(wellnessValues('cardio', { activity: 'Caminata', minutes: 20, incline: -1.5 }),
    { activity: 'Caminata', minutes: 20, incline: -1.5 });
});

test('aggregates only reported values and counts one weight per day', () => {
  const records = [
    { type: 'meal', date: '2025-03-01', values: { calories: 200, protein: 12 } },
    { type: 'meal', date: '2025-03-01', values: { calories: 300, carbs: 35, fat: 0 } },
    { type: 'meal', date: '2025-02-28', values: { calories: 999 } },
    { type: 'water', date: '2025-03-01', values: { ml: 700 } },
    { type: 'water', date: '2025-03-01', values: { ml: 125 } },
    { type: 'body', date: '2025-02-20', values: { weight: 80 } },
    { type: 'body', date: '2025-02-24', values: { weight: 81 } },
    { type: 'body', date: '2025-03-01', values: { weight: 85 } },
    { type: 'body', date: '2025-03-01', values: { weight: 82 } },
    { type: 'body', date: '2025-03-02', values: { weight: 95 } },
    { type: 'cardio', date: '2025-02-23', values: { minutes: 30, distance: 2.5 } },
    { type: 'cardio', date: '2025-02-28', values: { minutes: 45 } },
    { type: 'cardio', date: '2025-02-22', values: { minutes: 200, distance: 8 } },
  ];
  const { nutrition, body, cardio } = wellnessSummary(records, '2025-03-01');
  assert.deepEqual(nutrition.map(metric => metric[1]), [500, 12, 35, 0, 825]);
  assert.deepEqual(body.map(metric => metric[1]), [82, 80, 81.5, 81, 1.5]);
  assert.deepEqual(cardio.map(metric => metric[1]), [2, 75, 2.5]);
  assert.equal(wellnessSummary([], '2025-03-01').nutrition[0][1], undefined);
});
