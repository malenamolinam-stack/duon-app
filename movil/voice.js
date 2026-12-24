// Spoken cues with the phone's own voice (free, works offline). The audio mode lets it speak with the screen locked.
import * as Speech from 'expo-speech';
import { setAudioModeAsync } from 'expo-audio';
import { bestVoice } from './bestVoice';

const ready = setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'duckOthers' })
  .catch((error) => console.error('Audio mode failed:', error));

// shortcut: read once per app start, so a voice downloaded meanwhile is used after reopening the app.
const voice = Speech.getAvailableVoicesAsync()
  .then(bestVoice)
  .catch((error) => console.error('Voice list failed:', error));

export async function say(text) {
  await ready;
  Speech.speak(text, { language: 'es-MX', voice: await voice });
}
