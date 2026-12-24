import { useEffect, useState } from 'react';
import { ScrollView, Switch, Text, View } from 'react-native';
import { Button, s } from '../ui';
import * as tracker from '../tracker';
import { setVoiceOn, voiceOn } from '../voice';
import { formatDuration, formatKm, formatPace, walkStats } from '../walk.js';

// The walk in progress: Empezar, Pausar, Seguir, Terminar, with live time, distance, pace and speed.
// `onFinished(walk)` gets the finished walk read back from the phone.
export default function Walk({ dogName, onFinished, onBack }) {
  const [walk, setWalk] = useState(() => tracker.readWalk());
  const [now, setNow] = useState(Date.now());
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [voice, setVoice] = useState(voiceOn);
  const running = walk && !walk.endedAt && !walk.paused;
  const paused = walk && !walk.endedAt && walk.paused;

  useEffect(() => {
    const off = tracker.onPoints(() => setWalk(tracker.readWalk()));
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => {
      off();
      clearInterval(timer);
    };
  }, []);

  async function act(step) {
    setBusy(true);
    setMessage('');
    try {
      await step();
    } catch (error) {
      console.error('Walk step failed:', error);
      setMessage('Algo falló con el GPS. Inténtalo de nuevo.');
    } finally {
      setWalk(tracker.readWalk());
      setBusy(false);
    }
  }

  const begin = () => act(async () => {
    if (!(await tracker.askPermission())) {
      setMessage('Hace falta el permiso de ubicación «Siempre». Actívalo en Ajustes › Privacidad › Ubicación › DU·ON.');
      return;
    }
    await tracker.start();
  });
  const end = () => act(async () => onFinished(await tracker.finish()));

  const stats = walk && !walk.endedAt ? walkStats(walk, now) : null;
  return (
    <ScrollView contentContainerStyle={s.screen}>
      <Text style={s.logo}>DU·ON</Text>
      <Text style={s.h1}>{running ? 'Paseando' : paused ? 'En pausa' : `Salir con ${dogName || 'tu perro'}`}</Text>
      {stats ? (
        <View accessibilityLiveRegion="polite" style={{ marginBottom: 16 }}>
          <Text style={[s.h1, { fontSize: 48 }]}>{formatDuration(stats.activeMs)}</Text>
          <Text style={s.label}>Distancia: {formatKm(stats.meters)}</Text>
          <Text style={s.label}>Ritmo: {formatPace(stats.paceMinPerKm)}</Text>
          <Text style={s.label}>Velocidad: {stats.speedKmh.toFixed(1)} km/h</Text>
        </View>
      ) : (
        <Text style={s.muted}>Toca Empezar, guarda el teléfono en tu bolsillo y sal con tu perro. Puedes bloquear la pantalla: el recorrido se sigue grabando.</Text>
      )}
      {walk?.endedAt ? (
        <Text style={s.message}>Tu paseo anterior todavía no se guarda porque faltó internet. Vuelve al inicio con conexión y se guarda solo.</Text>
      ) : null}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <Text style={s.label} nativeID="voz">Avisos por voz</Text>
        <Switch
          accessibilityLabelledBy="voz"
          accessibilityLabel="Avisos por voz"
          value={voice}
          onValueChange={(on) => { setVoiceOn(on); setVoice(on); }}
        />
      </View>
      {!walk ? <Button label="Empezar" onPress={begin} disabled={busy} /> : null}
      {running ? <Button label="Pausar" secondary onPress={() => act(tracker.pause)} disabled={busy} /> : null}
      {paused ? <Button label="Seguir" onPress={() => act(tracker.resume)} disabled={busy} /> : null}
      {running || paused ? (
        // Held for 1.5 s so a touch in the pocket can't end the walk.
        <Button label="Terminar (mantén presionado)" hint="Mantén presionado para terminar el paseo" onPress={() => setMessage('Mantén presionado Terminar para acabar el paseo.')} onLongPress={end} disabled={busy} />
      ) : null}
      {!running && !paused ? <Button label="Volver" secondary onPress={onBack} disabled={busy} /> : null}
      <Text style={s.message} accessibilityLiveRegion="polite">{message}</Text>
    </ScrollView>
  );
}
