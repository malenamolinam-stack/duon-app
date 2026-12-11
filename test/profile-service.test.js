import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createProfileService, findProfileErrors } from '../src/storage/profile-service.js';
import { createFakeFirebase } from './support/fake-firebase.js';

const valid = () => ({
  person: { name: ' Ana ', fitness_level: 'walks' },
  dog: { name: ' Toby ', size: 'medium', age_years: 4 },
});

// Break: a complete, correct profile is rejected.
test('a complete profile has no errors', () => {
  assert.deepEqual(findProfileErrors(valid()), []);
});

// Break: empty names, unknown options or an impossible age slip through to the database.
test('each wrong field is reported by name', () => {
  const profile = {
    person: { name: '   ', fitness_level: 'flies' },
    dog: { name: '', size: 'tiny', age_years: 31 },
  };
  assert.deepEqual(findProfileErrors(profile), ['personName', 'fitnessLevel', 'dogName', 'dogSize', 'dogAge']);
});

// Break: an empty or fractional age box is accepted as an age.
test('the dog age must be a whole number from 0 to 30', () => {
  for (const age_years of [NaN, 2.5, -1]) {
    const profile = valid();
    profile.dog.age_years = age_years;
    assert.deepEqual(findProfileErrors(profile), ['dogAge'], `age ${age_years}`);
  }
  const puppy = valid();
  puppy.dog.age_years = 0;
  assert.deepEqual(findProfileErrors(puppy), []);
});

// Break: names are saved with stray spaces, or extra fields reach the database.
test('saveProfile stores trimmed names and only the known fields', async () => {
  const fake = createFakeFirebase();
  const { saveProfile } = createProfileService(fake);
  const profile = valid();
  profile.person.role = 'admin';

  assert.deepEqual(await saveProfile('u1', profile), {});
  assert.deepEqual(fake.calls.saveProfile, [{
    uid: 'u1',
    person: { name: 'Ana', fitness_level: 'walks' },
    dog: { name: 'Toby', size: 'medium', age_years: 4 },
  }]);
});

// Break: an invalid profile still reaches Firebase.
test('saveProfile does not write when a field is wrong', async () => {
  const fake = createFakeFirebase();
  const { saveProfile } = createProfileService(fake);
  const profile = valid();
  profile.dog.size = '';

  assert.deepEqual(await saveProfile('u1', profile), { errors: ['dogSize'] });
  assert.deepEqual(fake.calls.saveProfile, []);
});

// Break: a failed write is reported as saved.
test('saveProfile returns the error when Firebase refuses the write', async () => {
  const providerError = new Error('permission-denied');
  const fake = createFakeFirebase({ failWith: { saveProfile: providerError } });
  const { saveProfile } = createProfileService(fake);

  assert.deepEqual(await saveProfile('u1', valid()), { error: providerError });
});

// Break: loadProfile reads another person's data, or invents a profile before the first save.
test('loadProfile returns only this person\'s saved profile', async () => {
  const data = { person: { name: 'Ana', fitness_level: 'runs' }, dog: null };
  const fake = createFakeFirebase({ profile: { uid: 'u1', data } });
  const { loadProfile } = createProfileService(fake);

  assert.deepEqual(await loadProfile('u1'), data);
  assert.equal(await loadProfile('u2'), null);
});
