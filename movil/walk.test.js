import { test } from 'node:test';
import assert from 'node:assert/strict';
import { line, parseWalk, walkStats, speedNow, toSession, formatDuration, formatPace, formatDistance, formatSpeed, unitCue, endCue, cue, phaseCue, allClips } from './walk.js';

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

test('a stop does not count as moving, and the speed now drops to 0', () => {
  // 1 km in 10 min, then 3 min standing still with the GPS wandering ~1 m.
  const events = [{ start: 0 }];
  for (let s = 0; s <= 600; s += 5) events.push(p(21.0 + (0.009 * s) / 600, s * 1000));
  for (let s = 605; s <= 780; s += 5) events.push(p(21.009 + (s % 2 ? 0.00001 : -0.00001), s * 1000));
  const walk = parseWalk(log(...events));
  const st = walkStats(walk, 780000);
  assert.equal(st.activeMs, 780000);
  assert.ok(Math.abs(st.movingMs - 600000) < 10000, String(st.movingMs));
  assert.ok(Math.abs(st.speedKmh - 6) < 0.5, String(st.speedKmh)); // the average leaves out the stop
  assert.equal(speedNow(walk, 780000), 0);
  assert.ok(Math.abs(speedNow(walk, 600000) - 6) < 0.5, String(speedNow(walk, 600000)));
});

test('the chosen plan is kept, free walk by default', () => {
  assert.equal(parseWalk(log({ start: 0, plan: 'jog_run' })).plan, 'jog_run');
  assert.equal(parseWalk(log({ start: 0 })).plan, 'walk');
  assert.equal(toSession(parseWalk(log({ start: 0, plan: 'jog' }, { end: 1000 }))).plan, 'jog');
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
  assert.equal(formatDistance(1609.344, 'mi'), '1.00 mi');
  assert.equal(formatDistance(2345), '2.35 km');
  assert.equal(formatPace(10, 'mi'), '16:06 min/mi');
  assert.equal(formatSpeed(6, 'mi'), '3.7 mph');
  assert.equal(formatSpeed(6), '6.0 km/h');
});

test('accuracy is kept when the phone gives it, and left out when not', () => {
  const walk = parseWalk(log({ start: 0 }, { ...p(21.0, 1000), acc: 8.5 }, p(21.001, 2000)));
  assert.deepEqual(walk.segments[0].points.map((pt) => pt.acc), [8.5, undefined]);
  assert.ok(!('acc' in walk.segments[0].points[1])); // Firestore refuses undefined
});

test('spoken cues are made of recorded clips', () => {
  assert.deepEqual(unitCue(1, 60000), ['Un kilómetro,', 'un minuto.']);
  assert.deepEqual(unitCue(3, 33.6 * 60000), ['3 kilómetros,', '34 minutos.']);
  assert.deepEqual(endCue(2340, 28 * 60000), ['Paseo terminado.', '2 punto 3 kilómetros en', '28 minutos.']);
  assert.deepEqual(endCue(40, 20000), ['Paseo terminado.', '0 punto 0 kilómetros en', 'menos de un minuto.']);
  assert.deepEqual(unitCue(1, 60000, 'es', 'mi'), ['Una milla,', 'un minuto.']);
  assert.deepEqual(unitCue(2, 20 * 60000, 'en', 'mi'), ['2 miles,', '20 minutes.']);
  assert.deepEqual(endCue(3701, 28 * 60000, 'en', 'mi'), ['Walk finished.', '2 point 3 miles in', '28 minutes.']);
  const clips = new Set(allClips().map((c) => c.text));
  for (const [lang, unit, max, last] of [['es', 'km', 42, 30940], ['es', 'mi', 26, 32100], ['en', 'km', 42, 30940], ['en', 'mi', 26, 32100]]) {
    for (const clip of [...cue(lang, 'start'), ...cue(lang, 'pause'), ...cue(lang, 'resume'), ...unitCue(max, 300 * 60000, lang, unit), ...endCue(last, 0, lang, unit)]) {
      assert.ok(clips.has(clip), clip);
    }
    assert.ok(!clips.has(unitCue(max + 1, 0, lang, unit)[0])); // beyond these, the phone's voice reads it
  }
});

test('interval cues are recorded clips too', () => {
  const clips = new Set(allClips().map((c) => c.text));
  assert.deepEqual(phaseCue('es', 'jog', 1), ['Trota un minuto.']);
  assert.deepEqual(phaseCue('en', 'walk', 4), ['Walk 4 minutes.']);
  for (const lang of ['es', 'en']) {
    for (const [kind, min] of [['walk', 4], ['jog', 1], ['walk', 3], ['jog', 2], ['jog', 3], ['run', 1]]) {
      for (const clip of phaseCue(lang, kind, min)) assert.ok(clips.has(clip), clip);
    }
    assert.ok(clips.has(cue(lang, 'done')[0]));
  }
  assert.equal(allClips().length, 1766 + 14); // the 1,766 recorded on 24 Dec keep their numbers
});

test('the Spanish kilometer clips recorded first keep their place', () => {
  const clips = allClips();
  assert.equal(clips[0].text, 'Empezamos. Buen paseo.');
  assert.equal(clips[656].text, '30 punto 9 kilómetros en');
  assert.ok(clips.slice(0, 657).every((c) => c.lang === 'es'));
  assert.equal(new Set(clips.map((c) => c.text)).size, clips.length);
});
