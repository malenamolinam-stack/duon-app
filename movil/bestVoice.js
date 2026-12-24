// Picks the most natural Spanish voice installed. iOS reports Premium voices as "Default", so the identifier is checked too.
const LANGS = ['es-MX', 'es-US', 'es-419', 'es-ES'];

function score(v) {
  const id = v.identifier.toLowerCase();
  const quality = id.includes('premium') ? 2 : id.includes('enhanced') || v.quality === 'Enhanced' ? 1 : 0;
  const lang = LANGS.indexOf(v.language);
  return quality * 10 + (lang === -1 ? 0 : LANGS.length - lang);
}

export function bestVoice(voices) {
  const spanish = voices.filter((v) => v.language?.toLowerCase().startsWith('es'));
  return spanish.sort((a, b) => score(b) - score(a))[0]?.identifier;
}
