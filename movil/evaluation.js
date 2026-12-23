// Initial evaluation, taken from the V17 prototype questions (reference/DUON_Pruebas_V17.html).
// Name, size, age and the person's activity are already in the profile, so they are not asked again.
// Answers are stored as the option ids, so later rules (routines, alerts) don't depend on the wording.
export const QUESTIONS = [
  {
    id: 'breedType',
    title: '¿Conoces la raza de tu perro?',
    hint: 'Su raza nos ayuda a conocerlo. No determina por sí sola qué actividad puede realizar.',
    options: [['known', 'Conozco su raza'], ['mixed', 'Es mestizo'], ['unknown', 'No conozco su raza']],
  },
  {
    id: 'life',
    title: '¿En qué etapa de vida está?',
    options: [['puppy', 'Cachorro o en crecimiento'], ['adult', 'Adulto'], ['senior', 'Mayor / senior'], ['unsure', 'No estoy seguro']],
  },
  {
    id: 'muzzle',
    title: '¿Tu perro tiene el hocico corto o achatado?',
    hint: 'Los perros de hocico corto necesitan más cuidado con el calor y el esfuerzo.',
    options: [['flat', 'Sí, corto o achatado'], ['normal', 'No es achatado'], ['unsure', 'No estoy seguro']],
  },
  {
    id: 'dogActivity',
    title: '¿Cómo suelen ser los paseos con tu perro?',
    options: [['little', 'Sale poco o de vez en cuando'], ['walks', 'Camina con frecuencia'], ['active', 'Tiene paseos activos'], ['unsure', 'No estoy seguro']],
  },
  {
    id: 'together',
    title: '¿Ya han corrido juntos?',
    options: [['never', 'Nunca, sería nuestra primera vez'], ['sometimes', 'Lo hemos intentado algunas veces'], ['often', 'Ya corremos juntos con frecuencia']],
  },
  {
    id: 'leash',
    title: '¿Cómo suele ir tu perro con la correa?',
    options: [['close', 'Suele caminar cerca de mí'], ['pulls_sometimes', 'A veces tira o se cruza'], ['pulls_a_lot', 'Tira bastante o nos cuesta caminar juntos'], ['unsure', 'No estoy seguro']],
  },
  {
    id: 'goal',
    title: '¿Qué actividad quieren realizar?',
    hint: 'Caminar también es una meta.',
    options: [['walk', 'Caminar'], ['run', 'Correr'], ['walk_then_run', 'Empezar caminando para después trotar o correr']],
  },
  {
    id: 'days',
    title: '¿Cuántos días a la semana?',
    options: [['1', '1 día'], ['2', '2 días'], ['3', '3 días'], ['4plus', '4 o más días'], ['flexible', 'Prefiero decidir semana a semana']],
  },
  {
    id: 'duration',
    title: '¿Cuánto tiempo tienen por salida?',
    options: [['10_15', '10–15 minutos'], ['20_30', '20–30 minutos'], ['30_45', '30–45 minutos'], ['45plus', 'Más de 45 minutos'], ['unsure', 'Todavía no lo sé']],
  },
];

// shortcut: breed is free text, not the V17 catalog with breathing precautions; bring the catalog in with the routine rules (part 4).
export const BREED_MAX = 80;

// Returns the ids of the questions that are missing or wrong; empty means the evaluation can be saved.
export function findEvaluationErrors(answers) {
  const errors = QUESTIONS
    .filter((q) => !q.options.some(([id]) => id === answers[q.id]))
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
