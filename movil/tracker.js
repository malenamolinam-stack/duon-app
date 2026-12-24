// Records the walk with the screen locked, the same way the GPS test that passed on iPhone and Android did.
import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import { File, Paths } from 'expo-file-system';
import { UNIT_METERS, cue, endCue, line, parseWalk, phaseCue, unitCue, walkStats } from './walk.js';
import { phaseAt, planById } from './intervals';
import { prefs, t } from './prefs';
import { BELL, say } from './voice';

const TASK = 'duon-paseo';
// The walk lives in a file on the phone until it is saved in Firestore, so nothing is lost without signal or if the app closes.
const LOG = new File(Paths.document, 'paseo.txt');
const listeners = new Set();
let lastKm = null; // whole kilometers (or miles) already announced; null until the first points after the app (re)loads
let lastPhase = null; // routine step already announced, same idea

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
  const { lang, unit } = prefs();
  const km = Math.floor(meters / UNIT_METERS[unit]);
  if (lastKm !== null && km > lastKm) say(unitCue(km, activeMs, lang, unit));
  lastKm = km; // after a reload, start counting from here instead of repeating old kilometers
  const phase = phaseAt(planById(walk.plan), activeMs);
  const step = phase && (phase.done ? 'done' : phase.index);
  if (lastPhase !== null && step !== lastPhase) say(phase.done ? cue(lang, 'done') : phaseCue(lang, phase.kind, phase.minutes));
  lastPhase = step;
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
  foregroundService: { notificationTitle: 'DU·ON', notificationBody: t('recording') },
});
const stopUpdates = async () => {
  if (await Location.hasStartedLocationUpdatesAsync(TASK).catch(() => false)) await Location.stopLocationUpdatesAsync(TASK);
};

export async function start(planId = 'walk') {
  LOG.write(line({ start: Date.now(), plan: planId }));
  lastKm = 0;
  const first = phaseAt(planById(planId), 0);
  lastPhase = first ? 0 : null;
  await startUpdates();
  say([BELL, ...cue(prefs().lang, 'start'), ...(first ? phaseCue(prefs().lang, first.kind, first.minutes) : [])]);
}
export async function pause() {
  await stopUpdates(); // no GPS while paused: saves battery
  LOG.writeSync(line({ pause: Date.now() }), { append: true });
  say(cue(prefs().lang, 'pause'));
}
export async function resume() {
  LOG.writeSync(line({ resume: Date.now() }), { append: true });
  await startUpdates();
  say(cue(prefs().lang, 'resume'));
}
export async function finish() {
  await stopUpdates();
  LOG.writeSync(line({ end: Date.now() }), { append: true });
  const walk = readWalk();
  const { meters, activeMs } = walkStats(walk, walk.endedAt);
  say([BELL, ...endCue(meters, activeMs, prefs().lang, prefs().unit)]);
  return walk;
}
