import { useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { Button, Choices, Field, s } from '../ui';
import { t } from '../prefs';

import { DOG_SIZES, FITNESS_LEVELS } from '../../src/storage/profile-service.js';

// Same options and words as the web profile (src/i18n/strings.js).
const fitness = () => FITNESS_LEVELS.map((id) => [id, t(`fitness_${id}`)]);
const sizes = () => DOG_SIZES.map((id) => [id, t(`size_${id}`)]);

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
    setMessage(t('saving'));
    const result = await saveProfile(profile);
    setBusy(false);
    setErrors(result.errors ?? []);
    if (result.errors?.length) return setMessage(t('checkFields'));
    if (result.error) {
      console.error('Saving the profile failed:', result.error);
      return setMessage(t('saveFailed'));
    }
    setMessage('');
    onSaved(profile);
  }

  return (
    <ScrollView contentContainerStyle={s.screen} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" automaticallyAdjustKeyboardInsets>
      <Text style={s.logo}>DU·ON</Text>
      <Text style={s.h1}>{t('profileTitle')}</Text>
      <Field label={t('personName')} value={form.personName} onChangeText={set('personName')} autoComplete="given-name" maxLength={80} invalid={errors.includes('personName')} />
      <Choices label={t('fitnessLevel')} options={fitness()} value={form.fitnessLevel} onChange={set('fitnessLevel')} invalid={errors.includes('fitnessLevel')} />
      <Field label={t('dogName')} value={form.dogName} onChangeText={set('dogName')} maxLength={60} invalid={errors.includes('dogName')} />
      <Choices label={t('dogSize')} options={sizes()} value={form.dogSize} onChange={set('dogSize')} invalid={errors.includes('dogSize')} />
      <Field label={t('dogAge')} value={form.dogAge} onChangeText={set('dogAge')} keyboardType="number-pad" maxLength={2} invalid={errors.includes('dogAge')} />
      <Button label={t('saveProfile')} onPress={save} disabled={busy} />
      <Text style={s.message} accessibilityLiveRegion="polite">{message}</Text>
    </ScrollView>
  );
}
