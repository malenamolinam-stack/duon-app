import { test } from 'node:test';
import assert from 'node:assert/strict';
import { line, parseWalk, walkStats, toSession, formatDuration, formatPace, kmCue, endCue, allClips } from './walk.js';

// ~111 m per 0.001° of latitude.
const p = (lat, t) => ({ lat, lon: -89.6, t });
const log = (...events) => events.map(line).join('');

test('distance and time count only while the walk runs', () => {
  const walk = parseWalk(log(
    { start: 0 }, p(21.0, 0), p(21.001, 60000),
    { pause: 60000 }, p(21.005, 90000), // moved during the pause: ignored
    { resume: 120000 }, p(21.005, 120000), p(21.006, 180000),
    { end: 180000 },
  ));
  const s = walkStats(walk);
  assert.equal(walk.segments.length, 2);
  assert.equal(s.activeMs, 120000);
  assert.ok(Math.abs(s.meters - 222) < 2, String(s.meters)); // the jump across the pause is not counted
  assert.equal(walk.endedAt, 180000);
});

test('a stale point from before Empezar is dropped', () => {
  const walk = parseWalk(log(p(20.0, -5000), { start: 0 }, p(21.0, 1000), p(21.001, 6000)));
  assert.equal(walk.segments[0].points.length, 2);
});

test('a running walk uses now for its time, and survives a half-written line', () => {
  const walk = parseWalk(log({ start: 1000 }, p(21.0, 1000)) + '{"lat":21.0');
  assert.equal(walkStats(walk, 61000).activeMs, 60000);
  assert.equal(walk.endedAt, null);
});

test('pace and speed', () => {
  const walk = parseWalk(log({ start: 0 }, p(21.0, 0), p(21.009, 600000), { end: 600000 }));
  const s = walkStats(walk);
  assert.ok(Math.abs(s.paceMinPerKm - 10) < 0.1, String(s.paceMinPerKm)); // ~1 km in 10 min
  assert.ok(Math.abs(s.speedKmh - 6) < 0.1, String(s.speedKmh));
  assert.equal(walkStats(parseWalk(log({ start: 0 }, { end: 1000 }))).paceMinPerKm, null);
});

test('toSession has what Firestore stores', () => {
  const session = toSession(parseWalk(log({ start: 0 }, p(21.0, 0), p(21.001, 60000), { end: 60000 })));
  assert.equal(session.type, 'walk');
  assert.equal(session.active_ms, 60000);
  assert.equal(session.meters, 111);
  assert.equal(session.segments[0].points.length, 2);
});

test('formats', () => {
  assert.equal(formatDuration(65000), '01:05');
  assert.equal(formatDuration(3725000), '1:02:05');
  assert.equal(formatPace(9.5), '9:30 min/km');
  assert.equal(formatPace(null), '—');
});

test('accuracy is kept when the phone gives it, and left out when not', () => {
  const walk = parseWalk(log({ start: 0 }, { ...p(21.0, 1000), acc: 8.5 }, p(21.001, 2000)));
  assert.deepEqual(walk.segments[0].points.map((pt) => pt.acc), [8.5, undefined]);
  assert.ok(!('acc' in walk.segments[0].points[1])); // Firestore refuses undefined
});

test('spoken cues are made of recorded clips', () => {
  assert.deepEqual(kmCue(1, 60000), ['Un kilómetro,', 'un minuto.']);
  assert.deepEqual(kmCue(3, 33.6 * 60000), ['3 kilómetros,', '34 minutos.']);
  assert.deepEqual(endCue(2340, 28 * 60000), ['Paseo terminado.', '2 punto 3 kilómetros en', '28 minutos.']);
  assert.deepEqual(endCue(40, 20000), ['Paseo terminado.', '0 punto 0 kilómetros en', 'menos de un minuto.']);
  const clips = new Set(allClips());
  for (const clip of [...kmCue(42, 300 * 60000), ...endCue(30940, 0)]) assert.ok(clips.has(clip), clip);
  assert.ok(!clips.has(kmCue(43, 0)[0]) && !clips.has(endCue(31000, 0)[1])); // beyond these, the phone's voice reads it
});
