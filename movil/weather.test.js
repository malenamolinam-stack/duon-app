import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readWeather } from './weather.js';

const answer = (degrees, feels, unit = 'CELSIUS') => ({
  temperature: { degrees, unit }, feelsLikeTemperature: { degrees: feels, unit },
  precipitation: { probability: { percent: 40, type: 'RAIN' } },
  weatherCondition: { description: { text: 'Parcialmente nublado' } },
});

test('weather for the screen, with the heat warning on the feels-like temperature', () => {
  assert.deepEqual(readWeather(answer(29.4, 31.2)), { temp: 29, feels: 31, unit: 'C', rain: 40, text: 'Parcialmente nublado', hot: true });
  assert.equal(readWeather(answer(28, 30)).hot, false);
  assert.equal(readWeather(answer(84, 88, 'FAHRENHEIT')).hot, true); // 88 °F ≈ 31 °C
  assert.equal(readWeather(answer(84, 85, 'FAHRENHEIT')).hot, false);
  assert.equal(readWeather({ temperature: { degrees: 20 }, feelsLikeTemperature: { degrees: 20 } }).rain, 0);
});
