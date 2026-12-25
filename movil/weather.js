// Weather before going out (Google Weather API, current conditions). The key only allows this API and is capped at 300 calls a day.
const KEY = process.env.EXPO_PUBLIC_WEATHER_KEY;
export const HOT_FEELS_LIKE_C = 30; // provisional, to be reviewed by the UADY vet (part 3 proposal)

// What the screen shows, from the API's answer.
export function readWeather(data) {
  const feels = data.feelsLikeTemperature?.degrees;
  const unit = data.temperature?.unit === 'FAHRENHEIT' ? 'F' : 'C';
  const feelsC = unit === 'F' ? ((feels - 32) * 5) / 9 : feels;
  return {
    temp: Math.round(data.temperature?.degrees),
    feels: Math.round(feels),
    unit,
    rain: data.precipitation?.probability?.percent ?? 0,
    text: data.weatherCondition?.description?.text ?? '',
    hot: feelsC > HOT_FEELS_LIKE_C,
  };
}

// Returns the weather at lat/lon, or null without a key or on any error (the walk never depends on it).
// shortcut: at most one call every 30 min per app opening; real protection is a server-side call before the public launch.
let last = null; // { at, key, weather }
export async function fetchWeather(lat, lon, lang, imperial) {
  if (!KEY) return null;
  const cacheKey = `${lang}${imperial}`;
  if (last && last.key === cacheKey && Date.now() - last.at < 30 * 60000) return last.weather;
  const q = new URLSearchParams({
    key: KEY, 'location.latitude': lat, 'location.longitude': lon,
    languageCode: lang, unitsSystem: imperial ? 'IMPERIAL' : 'METRIC',
  });
  try {
    const res = await fetch(`https://weather.googleapis.com/v1/currentConditions:lookup?${q}`);
    if (!res.ok) throw new Error(`Weather ${res.status}`);
    const weather = readWeather(await res.json());
    last = { at: Date.now(), key: cacheKey, weather };
    return weather;
  } catch (error) {
    console.error('Weather failed:', error);
    return null;
  }
}
