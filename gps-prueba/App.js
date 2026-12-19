import { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import { File, Paths } from 'expo-file-system';
import { parseLog, summarize } from './track';

const TASK = 'duon-gps-prueba';

// Los puntos se guardan en el teléfono para que no se pierdan si la app o el teléfono se reinician.
const LOG = new File(Paths.document, 'recorrido.txt');
const readLog = () => (LOG.exists ? parseLog(LOG.textSync()) : null);
const listeners = new Set();

// La tarea se define fuera del componente para que el sistema la encuentre al despertar la app en segundo plano.
TaskManager.defineTask(TASK, ({ data, error }) => {
  if (error || !data) return;
  const lines = data.locations
    .map((l) => JSON.stringify({ lat: l.coords.latitude, lon: l.coords.longitude, t: l.timestamp }) + '\n')
    .join('');
  LOG.writeSync(lines, { append: true });
  listeners.forEach((fn) => fn(data.locations.length));
});

export default function App() {
  const [running, setRunning] = useState(false);
  const [count, setCount] = useState(0);
  const [result, setResult] = useState(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const add = (n) => setCount((c) => c + n);
    listeners.add(add);
    const log = readLog();
    Location.hasStartedLocationUpdatesAsync(TASK)
      .catch(() => false)
      .then((on) => {
        setRunning(on);
        if (!log) return;
        if (on) setCount(log.points.length);
        else setResult(resultOf(log));
      });
    return () => listeners.delete(add);
  }, []);

  async function start() {
    setMessage('');
    const fg = await Location.requestForegroundPermissionsAsync();
    const bg = fg.granted ? await Location.requestBackgroundPermissionsAsync() : fg;
    if (!bg.granted) {
      setMessage('Hace falta el permiso de ubicación «Siempre». Actívalo en Ajustes > Privacidad > Ubicación.');
      return;
    }
    LOG.write(JSON.stringify({ start: Date.now() }) + '\n');
    setCount(0);
    setResult(null);
    await Location.startLocationUpdatesAsync(TASK, {
      accuracy: Location.Accuracy.BestForNavigation,
      activityType: Location.ActivityType.Fitness,
      distanceInterval: 0,
      timeInterval: 5000,
      pausesUpdatesAutomatically: false,
      showsBackgroundLocationIndicator: true,
      foregroundService: {
        notificationTitle: 'DU·ON prueba de GPS',
        notificationBody: 'Grabando el recorrido',
      },
    });
    setRunning(true);
  }

  async function stop() {
    await Location.stopLocationUpdatesAsync(TASK);
    LOG.writeSync(JSON.stringify({ end: Date.now() }) + '\n', { append: true });
    setRunning(false);
    setResult(resultOf(readLog()));
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Prueba de GPS</Text>
      <Text style={styles.text}>
        Toca Empezar, bloquea la pantalla y sal 30 minutos con tu perro. Al volver, toca Terminar.
      </Text>
      <Pressable style={[styles.button, running && styles.stop]} onPress={running ? stop : start}>
        <Text style={styles.buttonText}>{running ? 'Terminar' : 'Empezar'}</Text>
      </Pressable>
      {running && <Text style={styles.text}>Puntos grabados: {count}</Text>}
      {message !== '' && <Text style={styles.text}>{message}</Text>}
      {result && <Result r={result} />}
      <StatusBar style="dark" />
    </View>
  );
}

// Si no hay {"end"}, la grabación se cortó sola antes de tocar Terminar (app cerrada o teléfono reiniciado).
function resultOf(log) {
  return { ...summarize(log.points), startedAt: log.startedAt, endedAt: log.endedAt };
}

const clock = (t) => (t ? new Date(t).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }) : '—');

function Result({ r }) {
  const min = (ms) => (ms / 60000).toFixed(1);
  const cut = !r.endedAt;
  const passed = !cut && r.points > 1 && r.longestGapMs <= 60000;
  return (
    <View style={styles.result}>
      <Text style={styles.verdict}>{passed ? 'Pasó' : 'Falló'}</Text>
      {cut && <Text style={styles.text}>La grabación se detuvo sola antes de que tocaras Terminar.</Text>}
      <Text style={styles.text}>
        Empezó: {clock(r.startedAt)} · Terminó: {clock(r.endedAt)}
      </Text>
      <Text style={styles.text}>Distancia: {(r.meters / 1000).toFixed(2)} km</Text>
      <Text style={styles.text}>Duración: {min(r.durationMs)} min</Text>
      <Text style={styles.text}>Puntos: {r.points}</Text>
      <Text style={styles.text}>
        Hueco más largo sin puntos: {min(r.longestGapMs)} min
        {r.longestGapMs > 60000 ? ` (desde las ${clock(r.longestGapAt)})` : ''}
      </Text>
      <Text style={styles.text}>Huecos de más de 1 minuto: {r.gapCount}</Text>
      <Text style={styles.small}>Toma captura de esta pantalla y mándala.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F7F1', padding: 28, justifyContent: 'center', gap: 16 },
  title: { fontSize: 32, fontWeight: '600', color: '#263B2D' },
  text: { fontSize: 17, color: '#263B2D', lineHeight: 24 },
  small: { fontSize: 14, color: '#263B2D' },
  button: { backgroundColor: '#426F51', borderRadius: 10, paddingVertical: 18, alignItems: 'center' },
  stop: { backgroundColor: '#E78949' },
  buttonText: { color: '#fff', fontSize: 19, fontWeight: '700' },
  result: { gap: 6, borderTopWidth: 1, borderTopColor: '#cad4ca', paddingTop: 16 },
  verdict: { fontSize: 26, fontWeight: '700', color: '#263B2D' },
});
