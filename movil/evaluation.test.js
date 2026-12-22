import { test } from 'node:test';
import assert from 'node:assert/strict';
import { QUESTIONS, findEvaluationErrors, cleanEvaluation } from './evaluation.js';

const complete = Object.fromEntries(QUESTIONS.map((q) => [q.id, q.options[0][0]]));

test('a full evaluation with a breed has no errors', () => {
  assert.deepEqual(findEvaluationErrors({ ...complete, breed: 'Beagle' }), []);
});

test('missing and unknown answers are reported', () => {
  const errors = findEvaluationErrors({ ...complete, breedType: 'mixed', life: undefined, goal: 'swim' });
  assert.deepEqual(errors, ['life', 'goal']);
});

test('breed is required only when the person knows it', () => {
  assert.deepEqual(findEvaluationErrors({ ...complete, breed: '  ' }), ['breed']);
  assert.deepEqual(findEvaluationErrors({ ...complete, breedType: 'mixed' }), []);
});

test('cleanEvaluation keeps only known questions and drops a stale breed', () => {
  const saved = cleanEvaluation({ ...complete, breedType: 'mixed', breed: 'Beagle', extra: 'x' });
  assert.equal(saved.breed, undefined);
  assert.equal(saved.extra, undefined);
  assert.equal(saved.breedType, 'mixed');
  assert.equal(cleanEvaluation({ ...complete, breed: ' Pug ' }).breed, 'Pug');
});

test('option ids are unique within each question', () => {
  for (const q of QUESTIONS) {
    const ids = q.options.map(([id]) => id);
    assert.equal(new Set(ids).size, ids.length, q.id);
  }
});
