// Records every spoken cue once with Google Text-to-Speech into assets/voz and writes assets/voz/index.js.
// Run on a computer signed in to gcloud: node scripts/grabar-voz.mjs   (about 11,500 characters, inside the free monthly tier)
import { execSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { allClips } from '../walk.js';

const VOICE = 'es-US-Chirp3-HD-Aoede'; // chosen by Malena on 23 Dec 2026
const PROJECT = 'alpine-sentry-517314-d0';
const dir = new URL('../assets/voz/', import.meta.url);
const token = execSync('gcloud auth print-access-token').toString().trim();
const clips = allClips();
mkdirSync(dir, { recursive: true });

async function record(text, file) {
  const res = await fetch('https://texttospeech.googleapis.com/v1/text:synthesize', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'x-goog-user-project': PROJECT, 'Content-Type': 'application/json' },
    body: JSON.stringify({ input: { text }, voice: { languageCode: 'es-US', name: VOICE }, audioConfig: { audioEncoding: 'MP3' } }),
  });
  if (res.status === 429) { // Chirp 3 HD allows few requests per minute
    await new Promise((r) => setTimeout(r, 10000));
    return record(text, file);
  }
  if (!res.ok) throw new Error(`${text}: ${res.status} ${await res.text()}`);
  writeFileSync(new URL(file, dir), Buffer.from((await res.json()).audioContent, 'base64'));
}

const names = clips.map((_, i) => `c${String(i).padStart(3, '0')}.mp3`);
for (let i = 0; i < clips.length; i += 2) {
  await Promise.all(clips.slice(i, i + 2).map((text, j) => record(text, names[i + j])));
  process.stdout.write(`\r${Math.min(i + 2, clips.length)}/${clips.length}`);
}
const entries = clips.map((text, i) => `  ${JSON.stringify(text)}: require('./${names[i]}'),`).join('\n');
writeFileSync(new URL('index.js', dir), `// Made by scripts/grabar-voz.mjs with ${VOICE}. Do not edit by hand.\nexport default {\n${entries}\n};\n`);
console.log(`\nListo: ${clips.length} audios.`);
