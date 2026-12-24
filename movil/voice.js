// Spoken cues with clips recorded once with Google's natural voice (assets/voz), so every phone sounds the same, offline.
// The audio mode lets them play with the screen locked. A cue without clips is read by the phone's own voice.
import * as Speech from 'expo-speech';
import { createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import CLIPS from './assets/voz';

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
  if (!parts.every((p) => CLIPS[p])) return Speech.speak(parts.join(' '), { language: 'es-MX' });
  for (const p of parts) await play(CLIPS[p]);
}

// Cues wait for the one before, so they never talk over each other.
export function say(parts) {
  queue = queue.then(() => speak(parts)).catch((error) => console.error('Voice cue failed:', error));
}
