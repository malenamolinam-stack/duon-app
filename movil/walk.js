// A walk as it is written on the phone while it runs: one JSON line per event.
// {"start":t,"plan":id} Empezar (plan: intervals.js) · {"pause":t} Pausar · {"resume":t} Seguir · {"end":t} Terminar · {"lat","lon","t","acc"} each GPS point (acc: accuracy radius in meters, when the phone gives it).
import { metersBetween } from './track.js';
import { phaseCues } from './intervals.js';

export const line = (event) => JSON.stringify(event) + '\n';

// Splits the log into the stretches when the walk was running; points that arrive during a pause are dropped.
export function parseWalk(text) {
  let startedAt = null;
  let plan = 'walk';
  let endedAt = null;
  let paused = false;
  const segments = [];
  for (const raw of text.split('\n')) {
    if (!raw) continue;
    let e;
    try {
      e = JSON.parse(raw);
    } catch {
      continue; // a half-written line if the phone switched off while writing
    }
    if ('start' in e) {
      startedAt = e.start;
      plan = e.plan ?? 'walk';
      segments.push({ from: e.start, to: null, points: [] });
    } else if ('pause' in e && !paused && segments.length) {
      paused = true;
      segments[segments.length - 1].to = e.pause;
    } else if ('resume' in e && paused) {
      paused = false;
      segments.push({ from: e.resume, to: null, points: [] });
    } else if ('end' in e) {
      endedAt = e.end;
      if (!paused && segments.length) segments[segments.length - 1].to = e.end;
      paused = false;
    } else if (e.lat != null && !paused && segments.length) {
      const seg = segments[segments.length - 1];
      // Android first hands back the last known location, which can be from before Empezar or Seguir.
      // acc is left out when missing: Firestore refuses undefined values.
      if (e.t >= seg.from) seg.points.push(e.acc != null ? { lat: e.lat, lon: e.lon, t: e.t, acc: e.acc } : { lat: e.lat, lon: e.lon, t: e.t });
    }
  }
  return { startedAt, endedAt, paused, plan, segments };
}

const STEP_M = 10; // GPS wanders a few meters while standing still: only a 10 m move counts as moving
const MIN_MPS = 0.3; // ~1 km/h: a 10 m step slower than this was mostly a stop (traffic light, sniffing)
const NOW_MS = 20000; // the speed shown during the walk uses the last 20 s

// Distance, active time, moving time, and pace and speed over the moving time. `now` stands in for the end of a stretch that is still running.
export function walkStats(walk, now = Date.now()) {
  let meters = 0;
  let activeMs = 0;
  let movingMs = 0;
  for (const seg of walk.segments) {
    activeMs += (seg.to ?? now) - seg.from;
    let anchor = seg.points[0];
    for (let i = 1; i < seg.points.length; i++) {
      const pt = seg.points[i];
      meters += metersBetween(seg.points[i - 1], pt);
      const step = metersBetween(anchor, pt);
      if (step < STEP_M) continue;
      const ms = pt.t - anchor.t;
      if (step / (ms / 1000) >= MIN_MPS) movingMs += ms;
      anchor = pt;
    }
  }
  const km = meters / 1000;
  return {
    meters,
    activeMs,
    movingMs,
    paceMinPerKm: km >= 0.05 && movingMs > 0 ? movingMs / 60000 / km : null, // too little distance gives a meaningless pace
    speedKmh: movingMs > 0 ? km / (movingMs / 3600000) : 0,
  };
}

// Speed right now in km/h, from the last 20 s; 0 when they have moved less than 10 m (stopped).
export function speedNow(walk, now = Date.now()) {
  const seg = walk.segments[walk.segments.length - 1];
  const pts = (seg?.points ?? []).filter((pt) => pt.t >= now - NOW_MS && pt.t <= now);
  if (pts.length < 2 || metersBetween(pts[0], pts[pts.length - 1]) < STEP_M) return 0;
  let m = 0;
  for (let i = 1; i < pts.length; i++) m += metersBetween(pts[i - 1], pts[i]);
  return m / 1000 / ((pts[pts.length - 1].t - pts[0].t) / 3600000);
}

// What is saved in Firestore for a finished walk.
export function toSession(walk) {
  const stats = walkStats(walk, walk.endedAt);
  return {
    type: 'walk',
    plan: walk.plan,
    started_at: new Date(walk.startedAt),
    ended_at: new Date(walk.endedAt),
    active_ms: stats.activeMs,
    moving_ms: stats.movingMs,
    meters: Math.round(stats.meters),
    // shortcut: every point in one document (1 MB holds ~10 h at one point every 5 s); move to a sub-collection if walks get that long.
    segments: walk.segments.map((s) => ({ points: s.points })),
  };
}

export const UNIT_METERS = { km: 1000, mi: 1609.344 };

export const formatDistance = (m, unit = 'km') => (m / UNIT_METERS[unit]).toFixed(2) + ' ' + unit;
export function formatDuration(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const mm = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}
export function formatPace(minPerKm, unit = 'km') {
  if (minPerKm == null || !Number.isFinite(minPerKm)) return '—';
  const total = Math.round((minPerKm * UNIT_METERS[unit]) / 1000 * 60);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')} min/${unit}`;
}
export const formatSpeed = (kmh, unit = 'km') => `${((kmh * 1000) / UNIT_METERS[unit]).toFixed(1)} ${unit === 'mi' ? 'mph' : 'km/h'}`;

// Spoken cues are lists of clips recorded once with a natural voice (assets/voz); allClips() is what gets recorded.
const WORDS = {
  es: {
    start: 'Empezamos. Buen paseo.', pause: 'Pausa.', resume: 'Seguimos.', end: 'Paseo terminado.',
    one: { km: 'Un kilómetro,', mi: 'Una milla,' }, many: { km: 'kilómetros,', mi: 'millas,' },
    dist: { km: 'kilómetros en', mi: 'millas en' }, point: 'punto',
    min0: 'menos de un minuto.', min1: 'un minuto.', mins: 'minutos.',
    walk: 'Camina', jog: 'Trota', run: 'Corre', done: 'Rutina terminada. Sigue a tu ritmo.',
  },
  en: {
    start: "Let's go. Enjoy your walk.", pause: 'Paused.', resume: 'Resuming.', end: 'Walk finished.',
    one: { km: '1 kilometer,', mi: '1 mile,' }, many: { km: 'kilometers,', mi: 'miles,' },
    dist: { km: 'kilometers in', mi: 'miles in' }, point: 'point',
    min0: 'less than a minute.', min1: '1 minute.', mins: 'minutes.',
    walk: 'Walk', jog: 'Jog', run: 'Run', done: 'Routine finished. Keep going at your own pace.',
  },
};
const MAX = { km: 42, mi: 26 }; // whole units announced
const MAX_TENTHS = { km: 309, mi: 199 }; // 30.9 km or 19.9 mi on the summary
const MAX_MIN = 300;

const unitClip = (w, n, unit) => (n === 1 ? w.one[unit] : `${n} ${w.many[unit]}`);
const minClip = (w, min) => (min === 0 ? w.min0 : min === 1 ? w.min1 : `${min} ${w.mins}`);
const distClip = (w, tenths, unit) => `${Math.floor(tenths / 10)} ${w.point} ${tenths % 10} ${w.dist[unit]}`;
const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

// Every clip as { lang, text }, Spanish kilometers first so the clips already recorded keep their numbers.
export function allClips() {
  const seen = new Set();
  const out = [];
  for (const [lang, unit] of [['es', 'km'], ['es', 'mi'], ['en', 'km'], ['en', 'mi']]) {
    const w = WORDS[lang];
    const texts = [w.start, w.pause, w.resume, w.end, ...range(1, MAX[unit]).map((n) => unitClip(w, n, unit)),
      ...range(0, MAX_MIN).map((m) => minClip(w, m)), ...range(0, MAX_TENTHS[unit]).map((t) => distClip(w, t, unit))];
    for (const text of texts) if (!seen.has(text)) seen.add(text) && out.push({ lang, text });
  }
  // Added later for interval routines: appended so the clips above keep their numbers.
  for (const lang of ['es', 'en']) {
    for (const [kind, min] of phaseCues()) out.push({ lang, text: phaseCue(lang, kind, min)[0] });
    out.push({ lang, text: WORDS[lang].done });
  }
  return out;
}

export const cue = (lang, name) => [WORDS[lang][name]];

// One clip per phrase so it sounds natural, e.g. "Trota un minuto." (kind: walk, jog or run).
export const phaseCue = (lang, kind, minutes) => [`${WORDS[lang][kind]} ${minClip(WORDS[lang], minutes)}`];

// At each whole kilometer or mile, e.g. "2 kilómetros, 24 minutos."
export function unitCue(n, activeMs, lang = 'es', unit = 'km') {
  const w = WORDS[lang];
  return [unitClip(w, n, unit), minClip(w, Math.round(activeMs / 60000))];
}

// At the end, e.g. "Paseo terminado. 2 punto 3 kilómetros en 28 minutos."
export function endCue(meters, activeMs, lang = 'es', unit = 'km') {
  const w = WORDS[lang];
  return [w.end, distClip(w, Math.round((meters / UNIT_METERS[unit]) * 10), unit), minClip(w, Math.round(activeMs / 60000))];
}
