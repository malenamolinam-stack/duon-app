// Cálculos de la prueba de GPS: distancia y huecos sin puntos.
// Cada punto: { lat, lon, t } con t en milisegundos.

const R = 6371000; // radio de la Tierra en metros

export function metersBetween(a, b) {
  const rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

// gapMs: a partir de cuántos milisegundos sin puntos se cuenta como hueco.
export function summarize(points, gapMs = 60000) {
  let meters = 0;
  let longestGapMs = 0;
  let gapCount = 0;
  for (let i = 1; i < points.length; i++) {
    meters += metersBetween(points[i - 1], points[i]);
    const gap = points[i].t - points[i - 1].t;
    if (gap > longestGapMs) longestGapMs = gap;
    if (gap > gapMs) gapCount++;
  }
  const durationMs = points.length > 1 ? points[points.length - 1].t - points[0].t : 0;
  return { points: points.length, meters, durationMs, longestGapMs, gapCount };
}
