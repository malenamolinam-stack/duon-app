// What kind of outing the dog may do, from the initial evaluation, and the interval routines (part 3 proposal, 23 Dec 2026).
// Prudent rule until the UADY vet reviews it: flat or unknown muzzle, puppies and seniors only walk or do short jog intervals.
export const PLANS = [
  { id: 'walk', level: 0 },
  { id: 'walk_jog_short', level: 1, steps: [['walk', 4], ['jog', 1]], repeat: 4 },
  { id: 'jog', level: 2 },
  { id: 'walk_jog', level: 2, steps: [['walk', 3], ['jog', 2]], repeat: 5 },
  { id: 'run', level: 3 },
  { id: 'jog_run', level: 3, steps: [['jog', 3], ['run', 1]], repeat: 5 },
];

// 0 walk only · 1 short jog intervals · 2 jogging · 3 running too.
export function activityLevel(evaluation) {
  if (!evaluation || evaluation.muzzle !== 'normal') return 0;
  const level = { little: 1, walks: 2, active: 3 }[evaluation.dogActivity] ?? 0;
  return ['puppy', 'senior'].includes(evaluation.life) ? Math.min(level, 1) : level;
}
export const allowedPlans = (evaluation) => PLANS.filter((p) => p.level <= activityLevel(evaluation));
export const planById = (id) => PLANS.find((p) => p.id === id) ?? PLANS[0];

// Where the routine is after `activeMs` of walking: { index, kind, minutes, leftMs }, { done: true } after the last step, null without a routine.
export function phaseAt(plan, activeMs) {
  if (!plan.steps) return null;
  let from = 0;
  for (let r = 0, index = 0; r < plan.repeat; r++) {
    for (const [kind, minutes] of plan.steps) {
      const to = from + minutes * 60000;
      if (activeMs < to) return { index, kind, minutes, leftMs: to - activeMs };
      from = to;
      index++;
    }
  }
  return { done: true };
}

// Every phase cue a routine can say, as [kind, minutes].
export const phaseCues = () => [...new Set(PLANS.flatMap((p) => p.steps ?? []).map(([k, m]) => `${k}:${m}`))].map((s) => [s.split(':')[0], Number(s.split(':')[1])]);
