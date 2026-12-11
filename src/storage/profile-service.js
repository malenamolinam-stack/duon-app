// Profile logic over a Firebase-shaped client (see client.js). Tests pass a fake.
// Field names and allowed values match the old Supabase tables (people, dogs),
// so the nightly copy back to Supabase needs no translation.
export const FITNESS_LEVELS = ['sedentary', 'walks', 'walks_and_jogs', 'runs'];
export const DOG_SIZES = ['small', 'medium', 'large', 'giant'];

// Returns the names of the fields that are wrong; empty means the profile can be saved.
export function findProfileErrors({ person, dog }) {
  const errors = [];
  const name = person.name.trim();
  if (name.length < 1 || name.length > 80) errors.push('personName');
  if (!FITNESS_LEVELS.includes(person.fitness_level)) errors.push('fitnessLevel');
  const dogName = dog.name.trim();
  if (dogName.length < 1 || dogName.length > 60) errors.push('dogName');
  if (!DOG_SIZES.includes(dog.size)) errors.push('dogSize');
  if (!Number.isInteger(dog.age_years) || dog.age_years < 0 || dog.age_years > 30) errors.push('dogAge');
  return errors;
}

export function createProfileService(client) {
  // The saved profile as { person, dog }, or null before the first save.
  async function loadProfile(uid) {
    return client.getProfile(uid);
  }

  // Checks and saves. Returns { errors } with the wrong fields, or { error } if saving failed, or {} on success.
  async function saveProfile(uid, profile) {
    const errors = findProfileErrors(profile);
    if (errors.length) return { errors };
    const person = { name: profile.person.name.trim(), fitness_level: profile.person.fitness_level };
    const dog = { name: profile.dog.name.trim(), size: profile.dog.size, age_years: profile.dog.age_years };
    try {
      await client.saveProfile(uid, person, dog);
      return {};
    } catch (error) {
      return { error };
    }
  }

  return { loadProfile, saveProfile };
}
