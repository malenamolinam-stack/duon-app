import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text } from 'react-native';
import { Button, s } from '../ui';
import { formatDuration, formatKm } from '../walk.js';

const day = (d) => d.toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric', month: 'short' });

// The person's past walks, newest first. `load()` returns them; tapping one opens it.
export default function History({ load, onOpen, onBack }) {
  const [sessions, setSessions] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    load().then(setSessions).catch((error) => {
      console.error('Loading walks failed:', error);
      setFailed(true);
    });
  }, [load]);

  return (
    <ScrollView contentContainerStyle={s.screen}>
      <Text style={s.logo}>DU·ON</Text>
      <Text style={s.h1}>Tus paseos</Text>
      {failed ? <Text style={s.message}>No pudimos cargar tus paseos. Revisa tu conexión.</Text> : null}
      {sessions === null && !failed ? <Text style={s.muted}>Cargando…</Text> : null}
      {sessions?.length === 0 ? <Text style={s.muted}>Todavía no hay paseos. ¡El primero los espera!</Text> : null}
      {sessions?.map((session) => (
        <Pressable key={session.id} accessibilityRole="button" onPress={() => onOpen(session)} style={s.option}>
          <Text style={s.optionText}>
            {day(session.started_at)} · {formatKm(session.meters)} · {formatDuration(session.active_ms)}
          </Text>
        </Pressable>
      ))}
      <Button label="Volver" secondary onPress={onBack} />
    </ScrollView>
  );
}
