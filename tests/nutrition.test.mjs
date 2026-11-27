import assert from 'node:assert/strict';
import test from 'node:test';
import { estimateNutrition } from '../src/nutrition.mjs';

const input = { age: 30, heightCm: 180, weightKg: 80, sex: 'male', activity: 'light' };

test('calculates Mifflin–St Jeor resting energy and applies the selected activity factor', () => {
  const result = estimateNutrition(input);
  assert.equal(result.restingKcal, 1780);
  assert.equal(result.maintenanceKcal, 2848);
  assert.equal(result.totalKcal, result.maintenanceKcal);
  assert.equal(estimateNutrition({ ...input, sex: 'female' }).restingKcal, 1614);
});

test('a small illustrative surplus is opt-in and macro energy matches its scenario', () => {
  const result = estimateNutrition({ ...input, surplus: true });
  const caloriesFromMacros = 4 * result.proteinG + 4 * result.carbohydrateG + 9 * result.fatG;
  assert.ok(Math.abs(caloriesFromMacros - result.totalKcal) < 1e-8);
  assert.ok(Math.abs(result.totalKcal - result.maintenanceKcal * 1.05) < 1e-8);
  assert.equal(estimateNutrition({ ...input, surplus: 'true' }).surplusKcal, 0);
});

test('requires adult age and explicit equation inputs without guessing from demo data', () => {
  for (const patch of [
    { age: 18 }, { age: 79 }, { age: 30.2 }, { weightKg: NaN }, { heightCm: 0 },
    { sex: '' }, { sex: 'toString' }, { activity: '__proto__' }, { activity: null },
  ]) assert.equal(estimateNutrition({ ...input, ...patch }), null);
  assert.equal(estimateNutrition({ weightKg: 80, heightCm: 180 }), null);
  assert.equal(estimateNutrition(null), null);
});
