import { test } from 'node:test';
import assert from 'node:assert/strict';
import { activityLevel, allowedPlans, phaseAt, planById, phaseCues } from './intervals.js';

const ev = (muzzle, dogActivity, life = 'adult') => ({ muzzle, dogActivity, life });

test('who may jog or run', () => {
  assert.equal(activityLevel(null), 0);
  assert.equal(activityLevel(ev('flat', 'active')), 0);
  assert.equal(activityLevel(ev('unsure', 'active')), 0);
  assert.equal(activityLevel(ev('normal', 'unsure')), 0);
  assert.equal(activityLevel(ev('normal', 'little')), 1);
  assert.equal(activityLevel(ev('normal', 'walks')), 2);
  assert.equal(activityLevel(ev('normal', 'active')), 3);
  assert.equal(activityLevel(ev('normal', 'active', 'senior')), 1);
  assert.deepEqual(allowedPlans(ev('normal', 'little')).map((p) => p.id), ['walk', 'walk_jog_short']);
  assert.equal(allowedPlans(ev('normal', 'active')).length, 6);
});

test('the phase follows the active time', () => {
  const plan = planById('walk_jog_short'); // 4 × (4 walk + 1 jog)
  assert.deepEqual(phaseAt(plan, 0), { index: 0, kind: 'walk', minutes: 4, leftMs: 240000 });
  assert.deepEqual(phaseAt(plan, 250000), { index: 1, kind: 'jog', minutes: 1, leftMs: 50000 });
  assert.equal(phaseAt(plan, 5 * 60000).index, 2);
  assert.deepEqual(phaseAt(plan, 20 * 60000), { done: true });
  assert.equal(phaseAt(planById('walk'), 1000), null);
  assert.equal(planById('nope').id, 'walk');
});

test('phase cues list each kind and length once', () => {
  assert.deepEqual(phaseCues(), [['walk', 4], ['jog', 1], ['walk', 3], ['jog', 2], ['jog', 3], ['run', 1]]);
});
