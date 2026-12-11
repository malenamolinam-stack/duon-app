import { test } from 'node:test';
import assert from 'node:assert/strict';
import { decodeDocument, decodeValue, toBackupRows } from '../scripts/backup-lib.js';

const ROOT = 'projects/p/databases/(default)/documents';

// Break: Firestore's text-encoded numbers reach Supabase as strings, or an unknown type is silently dropped.
test('decodeValue turns Firestore values into plain values', () => {
  assert.equal(decodeValue({ stringValue: 'Toby' }), 'Toby');
  assert.equal(decodeValue({ integerValue: '4' }), 4);
  assert.equal(decodeValue({ timestampValue: '2026-12-11T18:00:00Z' }), '2026-12-11T18:00:00Z');
  assert.equal(decodeValue({ nullValue: null }), null);
  assert.throws(() => decodeValue({ mapValue: {} }));
});

// Break: the person a dog belongs to is read from the wrong part of its path.
test('toBackupRows maps people and dogs to the backup tables', () => {
  const person = decodeDocument({
    name: `${ROOT}/people/uid-1`,
    fields: { name: { stringValue: 'Ana' }, fitness_level: { stringValue: 'walks' }, updated_at: { timestampValue: '2026-12-11T18:00:00Z' } },
  });
  const dog = decodeDocument({
    name: `${ROOT}/people/uid-1/dogs/principal`,
    fields: { name: { stringValue: 'Toby' }, size: { stringValue: 'large' }, age_years: { integerValue: '4' } },
  });

  assert.deepEqual(toBackupRows([person], [dog]), {
    personRows: [{ uid: 'uid-1', name: 'Ana', fitness_level: 'walks', updated_at: '2026-12-11T18:00:00Z' }],
    dogRows: [{ person_uid: 'uid-1', dog_id: 'principal', name: 'Toby', size: 'large', age_years: 4, updated_at: null }],
  });
});
