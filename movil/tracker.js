// Records the walk with the screen locked, the same way the GPS test that passed on iPhone and Android did.
import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import { File, Paths } from 'expo-file-system';
import { kmPhrase, line, parseWalk, walkStats } from './walk.js';
import { say } from './voice';

const TASK = 'duon-paseo';
// The walk lives in a file on the phone until it is saved in Firestore, so nothing is lost without signal or if the app closes.
const LOG = new File(Paths.document, 'paseo.txt');
const listeners = new Set();
let lastKm = null; // whole kilometers already announced; null until the first points after the app (re)loads

// Defined at load time so the system finds it when it wakes the app in the background.
TaskManager.defineTask(TASK, ({ data, error }) => {
  if (error || !data) return;
  LOG.writeSync(data.locations.map((l) => line({ lat: l.coords.latitude, lon: l.coords.longitude, t: l.timestamp, acc: l.coords.accuracy })).join(''), { append: true });
  listeners.forEach((fn) => fn());
  announceKm();
});

function announceKm() {
  const walk = readWalk();
  if (!walk || walk.paused || walk.endedAt) return;
  const { meters, activeMs } = walkStats(walk);
  const km = Math.floor(meters / 1000);
  if (lastKm !== null && km > lastKm) say(kmPhrase(km, activeMs));
  lastKm = km; // after a reload, start counting from here instead of repeating old kilometers
}

export const onPoints = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

// The walk on the phone (running, paused, or finished and not yet saved), or null.
export const readWalk = () => (LOG.exists ? parseWalk(LOG.textSync()) : null);
export const forgetWalk = () => LOG.exists && LOG.delete();

// Asks for "Always" location. Returns false if the person did not allow it.
export async function askPermission() {
  const fg = await Location.requestForegroundPermissionsAsync();
  const bg = fg.granted ? await Location.requestBackgroundPermissionsAsync() : fg;
  return bg.granted;
}

const startUpdates = () => Location.startLocationUpdatesAsync(TASK, {
  accuracy: Location.Accuracy.BestForNavigation,
  activityType: Location.ActivityType.Fitness,
  distanceInterval: 0,
  timeInterval: 1000, // Android only (iPhone already sends about one per second); 5 s cut corners and zigzagged
  pausesUpdatesAutomatically: false,
  showsBackgroundLocationIndicator: true,
  foregroundService: { notificationTitle: 'DU·ON', notificationBody: 'Grabando tu paseo' },
});
const stopUpdates = async () => {
  if (await Location.hasStartedLocationUpdatesAsync(TASK).catch(() => false)) await Location.stopLocationUpdatesAsync(TASK);
};

export async function start() {
  LOG.write(line({ start: Date.now() }));
  lastKm = 0;
  await startUpdates();
  say('Empezamos. Buen paseo.');
}
export async function pause() {
  await stopUpdates(); // no GPS while paused: saves battery
  LOG.writeSync(line({ pause: Date.now() }), { append: true });
  say('Pausa.');
}
export async function resume() {
  LOG.writeSync(line({ resume: Date.now() }), { append: true });
  await startUpdates();
  say('Seguimos.');
}
export async function finish() {
  await stopUpdates();
  LOG.writeSync(line({ end: Date.now() }), { append: true });
  const walk = readWalk();
  const { meters, activeMs } = walkStats(walk, walk.endedAt);
  say(`Paseo terminado. ${(meters / 1000).toFixed(1).replace('.', ' punto ')} kilómetros en ${Math.round(activeMs / 60000)} minutos.`);
  return walk;
}
