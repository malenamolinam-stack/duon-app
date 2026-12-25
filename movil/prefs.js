// Language and distance unit, kept on the phone so the background task (voice cues) reads them too.
import { File, Paths } from 'expo-file-system';
import { text } from './strings';

const FILE = new File(Paths.document, 'ajustes.json');
const deviceLang = Intl.DateTimeFormat().resolvedOptions().locale.startsWith('en') ? 'en' : 'es';
const DEFAULTS = { lang: deviceLang, unit: 'km' };

let cached = null;
export function prefs() {
  if (!cached) {
    try {
      cached = { ...DEFAULTS, ...(FILE.exists ? JSON.parse(FILE.textSync()) : {}) };
    } catch {
      cached = DEFAULTS; // an unreadable file falls back to the defaults
    }
  }
  return cached;
}
export function setPrefs(change) {
  cached = { ...prefs(), ...change };
  FILE.write(JSON.stringify(cached));
  return cached;
}

export const t = (key, vars) => text(prefs().lang, key, vars);
export const locale = () => (prefs().lang === 'en' ? 'en-US' : 'es-MX');
