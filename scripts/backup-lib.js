// Pure helpers for the nightly Firestore → Supabase copy (scripts/backup-firestore-to-supabase.js).

// Turns one Firestore REST value ({ stringValue: 'x' }, { integerValue: '4' }, …) into plain JS.
export function decodeValue(value) {
  if ('stringValue' in value) return value.stringValue;
  if ('integerValue' in value) return Number(value.integerValue);
  if ('doubleValue' in value) return value.doubleValue;
  if ('booleanValue' in value) return value.booleanValue;
  if ('timestampValue' in value) return value.timestampValue;
  if ('nullValue' in value) return null;
  throw new Error(`Unsupported Firestore value: ${Object.keys(value).join(',')}`);
}

// A Firestore REST document → { id, path, fields } with plain values.
export function decodeDocument(doc) {
  const fields = {};
  for (const [key, value] of Object.entries(doc.fields ?? {})) fields[key] = decodeValue(value);
  const path = doc.name.split('/documents/')[1];
  return { id: path.split('/').pop(), path, fields };
}

// Rows for backup_people and backup_dogs, from decoded people and dogs documents.
export function toBackupRows(people, dogs) {
  const personRows = people.map(({ id, fields }) => ({
    uid: id,
    name: fields.name,
    fitness_level: fields.fitness_level,
    updated_at: fields.updated_at ?? null,
  }));
  const dogRows = dogs.map(({ id, path, fields }) => ({
    person_uid: path.split('/')[1],
    dog_id: id,
    name: fields.name,
    size: fields.size,
    age_years: fields.age_years,
    updated_at: fields.updated_at ?? null,
  }));
  return { personRows, dogRows };
}
