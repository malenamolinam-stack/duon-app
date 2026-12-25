// Spoken cues with clips recorded once with Google's natural voice (assets/voz), so every phone sounds the same, offline.
// The audio mode lets them play with the screen locked. A cue without clips is read by the phone's own voice.
import * as Speech from 'expo-speech';
import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { File, Paths } from 'expo-file-system';
import CLIPS from './assets/voz';
import { prefs } from './prefs';

export const BELL = 'campana';
const SOUNDS = { ...CLIPS, [BELL]: require('./assets/campana.wav') };

// Voice on unless turned off; the bell at start and end always sounds. Kept on the phone so the background task reads it too.
const SETTING = new File(Paths.document, 'voz-apagada.txt');
export const voiceOn = () => !SETTING.exists;
export const setVoiceOn = (on) => (on ? SETTING.exists && SETTING.delete() : SETTING.write('1'));

const ready = setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'duckOthers' })
  .catch((error) => console.error('Audio mode failed:', error));

let player = null;
let queue = Promise.resolve();

function play(source) {
  player ??= createAudioPlayer();
  return new Promise((resolve) => {
    const sub = player.addListener('playbackStatusUpdate', (s) => {
      if (s.didJustFinish) { sub.remove(); resolve(); }
    });
    player.replace(source);
    player.play();
  });
}

async function speak(parts) {
  await ready;
  const words = parts.filter((p) => p !== BELL);
  if (words.every((p) => SOUNDS[p])) {
    for (const p of parts) await play(SOUNDS[p]);
    return;
  }
  if (parts[0] === BELL) await play(SOUNDS[BELL]);
  Speech.speak(words.join(' '), { language: prefs().lang === 'en' ? 'en-US' : 'es-MX' });
}

// Cues wait for the one before, so they never talk over each other.
export function say(parts) {
  const heard = voiceOn() ? parts : parts.filter((p) => p === BELL);
  if (!heard.length) return;
  queue = queue.then(() => speak(heard)).catch((error) => console.error('Voice cue failed:', error));
}
