import { test } from 'node:test';
import assert from 'node:assert/strict';
import { strings, text } from './strings.js';
import { findParityGaps } from '../src/i18n/parity.js';
import { QUESTIONS } from './evaluation.js';

test('every word exists in Spanish and English', () => {
  assert.deepEqual(findParityGaps(strings), []);
});

test('every evaluation question and option has its words', () => {
  for (const q of QUESTIONS) {
    const keys = [`q_${q.id}`, ...(q.hint ? [`q_${q.id}_hint`] : []), ...q.options.map((o) => `q_${q.id}_${o}`)];
    for (const key of keys) assert.ok(strings.es[key] && strings.en[key], key);
  }
});

test('placeholders are filled and web words are shared', () => {
  assert.equal(text('en', 'hello', { name: 'Ana' }), 'Hi, Ana');
  assert.equal(text('es', 'profileTitle'), 'Tu perfil y el de tu perro');
  assert.equal(text('en', 'nope'), 'nope');
});
