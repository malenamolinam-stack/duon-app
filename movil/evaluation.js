// Initial evaluation, taken from the V17 prototype questions (reference/DUON_Pruebas_V17.html).
// Name, size, age and the person's activity are already in the profile, so they are not asked again.
// Answers are stored as the option ids, so later rules (routines, alerts) don't depend on the wording (strings.js: q_<id>, q_<id>_hint, q_<id>_<option>).
export const QUESTIONS = [
  { id: 'breedType', hint: true, options: ['known', 'mixed', 'unknown'] },
  { id: 'life', options: ['puppy', 'adult', 'senior', 'unsure'] },
  { id: 'muzzle', hint: true, options: ['flat', 'normal', 'unsure'] },
  { id: 'dogActivity', options: ['little', 'walks', 'active', 'unsure'] },
  { id: 'together', options: ['never', 'sometimes', 'often'] },
  { id: 'leash', options: ['close', 'pulls_sometimes', 'pulls_a_lot', 'unsure'] },
  { id: 'goal', hint: true, options: ['walk', 'run', 'walk_then_run'] },
  { id: 'days', options: ['1', '2', '3', '4plus', 'flexible'] },
  { id: 'duration', options: ['10_15', '20_30', '30_45', '45plus', 'unsure'] },
];

// shortcut: breed is free text, not the V17 catalog with breathing precautions; bring the catalog in with the routine rules (part 4).
export const BREED_MAX = 80;

// Returns the ids of the questions that are missing or wrong; empty means the evaluation can be saved.
export function findEvaluationErrors(answers) {
  const errors = QUESTIONS
    .filter((q) => !q.options.includes(answers[q.id]))
    .map((q) => q.id);
  const breed = (answers.breed ?? '').trim();
  if (answers.breedType === 'known' && (breed.length < 1 || breed.length > BREED_MAX)) errors.push('breed');
  return errors;
}

// The answers as they are saved: only known questions, breed only when it applies.
export function cleanEvaluation(answers) {
  const clean = Object.fromEntries(QUESTIONS.map((q) => [q.id, answers[q.id]]));
  if (answers.breedType === 'known') clean.breed = answers.breed.trim();
  return clean;
}
