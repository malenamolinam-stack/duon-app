import { useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { Button, Choices, Field, s } from '../ui';

// Same options and wording as the web profile (src/i18n/strings.js); ids from src/storage/profile-service.js.
const FITNESS = [['sedentary', 'Me muevo poco'], ['walks', 'Camino con frecuencia'], ['walks_and_jogs', 'Camino y a veces corro'], ['runs', 'Corro regularmente']];
const SIZES = [['small', 'Pequeño'], ['medium', 'Mediano'], ['large', 'Grande'], ['giant', 'Gigante']];

// The person's and dog's profile. `saved` is what was loaded ({ person, dog }) or null.
export default function Profile({ saved, saveProfile, onSaved }) {
  const [form, setForm] = useState({
    personName: saved?.person?.name ?? '',
    fitnessLevel: saved?.person?.fitness_level ?? '',
    dogName: saved?.dog?.name ?? '',
    dogSize: saved?.dog?.size ?? '',
    dogAge: saved?.dog?.age_years != null ? String(saved.dog.age_years) : '',
  });
  const [errors, setErrors] = useState([]);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  async function save() {
    const age = form.dogAge.trim();
    const profile = {
      person: { name: form.personName, fitness_level: form.fitnessLevel },
      dog: { name: form.dogName, size: form.dogSize, age_years: /^\d+$/.test(age) ? Number(age) : NaN },
    };
    setBusy(true);
    setMessage('Guardando…');
    const result = await saveProfile(profile);
    setBusy(false);
    setErrors(result.errors ?? []);
    if (result.errors?.length) return setMessage('Revisa los campos marcados.');
    if (result.error) {
      console.error('Saving the profile failed:', result.error);
      return setMessage('No pudimos guardar. Revisa tu conexión e inténtalo de nuevo.');
    }
    setMessage('');
    onSaved(profile);
  }

  return (
    <ScrollView contentContainerStyle={s.screen} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" automaticallyAdjustKeyboardInsets>
      <Text style={s.logo}>DU·ON</Text>
      <Text style={s.h1}>Tu perfil y el de tu perro</Text>
      <Field label="Tu nombre" value={form.personName} onChangeText={set('personName')} autoComplete="given-name" maxLength={80} invalid={errors.includes('personName')} />
      <Choices label="¿Cómo te mueves hoy?" options={FITNESS} value={form.fitnessLevel} onChange={set('fitnessLevel')} invalid={errors.includes('fitnessLevel')} />
      <Field label="Nombre de tu perro" value={form.dogName} onChangeText={set('dogName')} maxLength={60} invalid={errors.includes('dogName')} />
      <Choices label="¿De qué tamaño es?" options={SIZES} value={form.dogSize} onChange={set('dogSize')} invalid={errors.includes('dogSize')} />
      <Field label="Edad de tu perro (años)" value={form.dogAge} onChangeText={set('dogAge')} keyboardType="number-pad" maxLength={2} invalid={errors.includes('dogAge')} />
      <Button label="Guardar" onPress={save} disabled={busy} />
      <Text style={s.message} accessibilityLiveRegion="polite">{message}</Text>
    </ScrollView>
  );
}
