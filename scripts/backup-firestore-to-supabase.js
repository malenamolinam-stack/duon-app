// Nightly copy of the app's Firestore data into Supabase (backup_people, backup_dogs).
// Run by .github/workflows/backup.yml. Needs:
//   GOOGLE_ACCESS_TOKEN  – from the firestore-backup service account (read-only on Firestore)
//   SUPABASE_SECRET_KEY  – Supabase secret key, stored as a GitHub secret
// Rows of people who deleted their data in the app are deleted from the backup too.
import { decodeDocument, toBackupRows } from './backup-lib.js';

const PROJECT = 'alpine-sentry-517314-d0';
const FIRESTORE = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;
const SUPABASE = 'https://isqnnbbttxgotlnqxnkr.supabase.co/rest/v1';
const { GOOGLE_ACCESS_TOKEN, SUPABASE_SECRET_KEY } = process.env;
if (!GOOGLE_ACCESS_TOKEN || !SUPABASE_SECRET_KEY) throw new Error('Missing GOOGLE_ACCESS_TOKEN or SUPABASE_SECRET_KEY');

async function call(url, options = {}) {
  const response = await fetch(url, options);
  if (!response.ok) throw new Error(`${options.method ?? 'GET'} ${url.split('?')[0]} → ${response.status} ${await response.text()}`);
  return response.status === 204 ? null : response.json().catch(() => null);
}

// Every document of the people collection, page by page.
async function listPeople() {
  const docs = [];
  let pageToken = '';
  do {
    const page = await call(`${FIRESTORE}/people?pageSize=300${pageToken && `&pageToken=${pageToken}`}`, {
      headers: { Authorization: `Bearer ${GOOGLE_ACCESS_TOKEN}` },
    });
    docs.push(...(page.documents ?? []));
    pageToken = page.nextPageToken ?? '';
  } while (pageToken);
  return docs.map(decodeDocument);
}

// Every dog under every person, in one collection-group query.
async function listDogs() {
  const results = await call(`${FIRESTORE}:runQuery`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${GOOGLE_ACCESS_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'dogs', allDescendants: true }] } }),
  });
  return results.filter((r) => r.document).map((r) => decodeDocument(r.document));
}

const supabaseHeaders = { apikey: SUPABASE_SECRET_KEY, 'Content-Type': 'application/json' };

async function upsert(table, conflict, rows) {
  if (!rows.length) return;
  await call(`${SUPABASE}/${table}?on_conflict=${conflict}`, {
    method: 'POST',
    headers: { ...supabaseHeaders, Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify(rows.map((row) => ({ ...row, copied_at: new Date().toISOString() }))),
  });
}

// Deletes backup rows whose key is no longer in Firestore.
async function prune(table, filter) {
  await call(`${SUPABASE}/${table}?${filter}`, { method: 'DELETE', headers: { ...supabaseHeaders, Prefer: 'return=minimal' } });
}

const quote = (values) => values.map((v) => `"${v.replaceAll('"', '\\"')}"`).join(',');

const { personRows, dogRows } = toBackupRows(await listPeople(), await listDogs());
// A dog whose person has no profile yet cannot be backed up (its person row is missing).
const uids = new Set(personRows.map((p) => p.uid));
const savedDogs = dogRows.filter((d) => uids.has(d.person_uid));

await upsert('backup_people', 'uid', personRows);
await upsert('backup_dogs', 'person_uid,dog_id', savedDogs);
// shortcut: the keep-list goes in the URL, fine for a few thousand people; switch to a SQL function past that.
await prune('backup_people', personRows.length ? `uid=not.in.(${quote([...uids])})` : 'uid=not.is.null');
for (const uid of uids) {
  const dogIds = savedDogs.filter((d) => d.person_uid === uid).map((d) => d.dog_id);
  await prune('backup_dogs', `person_uid=eq.${encodeURIComponent(uid)}${dogIds.length ? `&dog_id=not.in.(${quote(dogIds)})` : ''}`);
}

console.log(`Copied ${personRows.length} people and ${savedDogs.length} dogs to Supabase.`);
