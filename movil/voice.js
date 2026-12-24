// Spoken cues with the phone's own voice (free, works offline). The audio mode lets it speak with the screen locked.
import * as Speech from 'expo-speech';
import { setAudioModeAsync } from 'expo-audio';

const ready = setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'duckOthers' })
  .catch((error) => console.error('Audio mode failed:', error));

export async function say(text) {
  await ready;
  Speech.speak(text, { language: 'es-MX' });
}
