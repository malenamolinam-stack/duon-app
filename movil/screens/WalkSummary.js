import { ScrollView, Text } from 'react-native';
import { Button, s } from '../ui';
import RouteMap from './RouteMap';
import { formatDuration, formatKm, formatPace } from '../walk.js';

const when = (d) => d.toLocaleString('es-MX', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });

// A finished walk, as saved in Firestore: map and numbers.
export default function WalkSummary({ session, note, onBack }) {
  const km = session.meters / 1000;
  const pace = km >= 0.05 ? session.active_ms / 60000 / km : null;
  const speed = session.active_ms > 0 ? km / (session.active_ms / 3600000) : 0;
  return (
    <ScrollView contentContainerStyle={s.screen}>
      <Text style={s.logo}>DU·ON</Text>
      <Text style={s.h1}>Tu paseo</Text>
      <Text style={s.muted}>{when(session.started_at)}</Text>
      <RouteMap segments={session.segments} />
      <Text style={s.label}>Distancia: {formatKm(session.meters)}</Text>
      <Text style={s.label}>Tiempo: {formatDuration(session.active_ms)}</Text>
      <Text style={s.label}>Ritmo: {formatPace(pace)}</Text>
      <Text style={s.label}>Velocidad: {speed.toFixed(1)} km/h</Text>
      {note ? <Text style={s.message} accessibilityLiveRegion="polite">{note}</Text> : null}
      <Button label="Volver" secondary onPress={onBack} />
    </ScrollView>
  );
}
