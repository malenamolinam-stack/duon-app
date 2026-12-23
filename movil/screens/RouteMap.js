import MapView, { Polyline } from 'react-native-maps';
import { Text } from 'react-native';
import { color, s } from '../ui';

// The route as one line per stretch (a pause leaves a gap). Apple Maps on iPhone, Google Maps on Android.
export default function RouteMap({ segments }) {
  const points = segments.flatMap((seg) => seg.points);
  if (points.length < 2) return <Text style={s.muted}>No hay suficientes puntos para dibujar el recorrido.</Text>;
  const lats = points.map((p) => p.lat);
  const lons = points.map((p) => p.lon);
  const region = {
    latitude: (Math.min(...lats) + Math.max(...lats)) / 2,
    longitude: (Math.min(...lons) + Math.max(...lons)) / 2,
    latitudeDelta: Math.max(0.004, (Math.max(...lats) - Math.min(...lats)) * 1.4),
    longitudeDelta: Math.max(0.004, (Math.max(...lons) - Math.min(...lons)) * 1.4),
  };
  return (
    <MapView
      style={{ height: 320, borderRadius: 20, marginBottom: 16 }}
      initialRegion={region}
      accessibilityLabel="Mapa del recorrido"
    >
      {segments.map((seg, i) => (
        <Polyline
          key={i}
          coordinates={seg.points.map((p) => ({ latitude: p.lat, longitude: p.lon }))}
          strokeColor={color.orange}
          strokeWidth={5}
        />
      ))}
    </MapView>
  );
}
