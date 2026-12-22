import { test } from 'node:test';
import assert from 'node:assert/strict';
import { metersBetween, parseLog, summarize } from './track.js';

test('0.001° de latitud son unos 111 metros', () => {
  const m = metersBetween({ lat: 21, lon: -89.6 }, { lat: 21.001, lon: -89.6 });
  assert.ok(Math.abs(m - 111.2) < 1, m);
});

test('cuenta distancia, duración y huecos de más de un minuto', () => {
  const p = (lat, s) => ({ lat, lon: -89.6, t: s * 1000 });
  const s = summarize([p(21, 0), p(21.001, 10), p(21.002, 100), p(21.003, 110)]);
  assert.equal(s.points, 4);
  assert.ok(Math.abs(s.meters - 333.6) < 2, s.meters);
  assert.equal(s.durationMs, 110000);
  assert.equal(s.longestGapMs, 90000);
  assert.equal(s.longestGapAt, 10000);
  assert.equal(s.gapCount, 1);
});

test('sin puntos suficientes no truena', () => {
  assert.deepEqual(summarize([]), { points: 0, meters: 0, durationMs: 0, longestGapMs: 0, longestGapAt: null, gapCount: 0 });
});

test('lee el recorrido guardado aunque la última línea quedó a medias', () => {
  const text = '{"start":1}\n{"lat":21,"lon":-89.6,"t":2}\n{"lat":21.001,"lon":-89.6,"t":3}\n{"lat":21.0';
  assert.deepEqual(parseLog(text), {
    startedAt: 1,
    endedAt: null,
    points: [{ lat: 21, lon: -89.6, t: 2 }, { lat: 21.001, lon: -89.6, t: 3 }],
  });
  assert.equal(parseLog('{"start":1}\n{"end":9}\n').endedAt, 9);
});

test('ignora los puntos de antes de tocar Empezar', () => {
  const text = '{"start":100}\n{"lat":21,"lon":-89.6,"t":40}\n{"lat":21,"lon":-89.6,"t":105}\n';
  assert.deepEqual(parseLog(text).points, [{ lat: 21, lon: -89.6, t: 105 }]);
});
