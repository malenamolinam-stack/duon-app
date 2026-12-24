// A walk as it is written on the phone while it runs: one JSON line per event.
// {"start":t} Empezar · {"pause":t} Pausar · {"resume":t} Seguir · {"end":t} Terminar · {"lat","lon","t","acc"} each GPS point (acc: accuracy radius in meters, when the phone gives it).
import { metersBetween } from './track.js';

export const line = (event) => JSON.stringify(event) + '\n';

// Splits the log into the stretches when the walk was running; points that arrive during a pause are dropped.
export function parseWalk(text) {
  let startedAt = null;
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
  return { startedAt, endedAt, paused, segments };
}

// Distance, active time, pace and speed. `now` stands in for the end of a stretch that is still running.
export function walkStats(walk, now = Date.now()) {
  let meters = 0;
  let activeMs = 0;
  for (const seg of walk.segments) {
    activeMs += (seg.to ?? now) - seg.from;
    for (let i = 1; i < seg.points.length; i++) meters += metersBetween(seg.points[i - 1], seg.points[i]);
  }
  const km = meters / 1000;
  return {
    meters,
    activeMs,
    paceMinPerKm: km >= 0.05 ? activeMs / 60000 / km : null, // too little distance gives a meaningless pace
    speedKmh: activeMs > 0 ? km / (activeMs / 3600000) : 0,
  };
}

// What is saved in Firestore for a finished walk.
export function toSession(walk) {
  const stats = walkStats(walk, walk.endedAt);
  return {
    type: 'walk',
    started_at: new Date(walk.startedAt),
    ended_at: new Date(walk.endedAt),
    active_ms: stats.activeMs,
    meters: Math.round(stats.meters),
    // shortcut: every point in one document (1 MB holds ~10 h at one point every 5 s); move to a sub-collection if walks get that long.
    segments: walk.segments.map((s) => ({ points: s.points })),
  };
}

export const formatKm = (m) => (m / 1000).toFixed(2) + ' km';
export function formatDuration(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const mm = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}
export function formatPace(minPerKm) {
  if (minPerKm == null || !Number.isFinite(minPerKm)) return '—';
  const total = Math.round(minPerKm * 60);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')} min/km`;
}

// Spoken cues are lists of clips recorded once with a natural voice (assets/voz); allClips() is what gets recorded.
export const CUES = { start: 'Empezamos. Buen paseo.', pause: 'Pausa.', resume: 'Seguimos.', end: 'Paseo terminado.' };
const MAX_KM = 42;
const MAX_MIN = 300;
const MAX_TENTHS = 309; // 30.9 km on the summary

const kmClip = (km) => (km === 1 ? 'Un kilómetro,' : `${km} kilómetros,`);
const minClip = (min) => (min === 0 ? 'menos de un minuto.' : min === 1 ? 'un minuto.' : `${min} minutos.`);
const distClip = (tenths) => `${Math.floor(tenths / 10)} punto ${tenths % 10} kilómetros en`;

export function allClips() {
  const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
  return [...Object.values(CUES), ...range(1, MAX_KM).map(kmClip), ...range(0, MAX_MIN).map(minClip), ...range(0, MAX_TENTHS).map(distClip)];
}

// At each whole kilometer, e.g. "2 kilómetros, 24 minutos."
export function kmCue(km, activeMs) {
  return [kmClip(km), minClip(Math.round(activeMs / 60000))];
}

// At the end, e.g. "Paseo terminado. 2 punto 3 kilómetros en 28 minutos."
export function endCue(meters, activeMs) {
  return [CUES.end, distClip(Math.round(meters / 100)), minClip(Math.round(activeMs / 60000))];
}
