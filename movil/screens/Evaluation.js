import { useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { Button, Choices, Field, s } from '../ui';
import { BREED_MAX, QUESTIONS, cleanEvaluation, findEvaluationErrors } from '../evaluation';
import { t } from '../prefs';

// Initial evaluation. `saved` is the stored answers or null; `save(answers)` writes them.
export default function Evaluation({ dogName, saved, save, onSaved }) {
  const [answers, setAnswers] = useState(saved ?? {});
  const [errors, setErrors] = useState([]);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (key) => (value) => setAnswers((a) => ({ ...a, [key]: value }));

  async function submit() {
    const found = findEvaluationErrors(answers);
    setErrors(found);
    if (found.length) return setMessage(t('evalMissing'));
    setBusy(true);
    setMessage(t('saving'));
    try {
      const clean = cleanEvaluation(answers);
      await save(clean);
      setMessage('');
      onSaved(clean);
    } catch (error) {
      console.error('Saving the evaluation failed:', error);
      setMessage(t('saveFailed'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={s.screen} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" automaticallyAdjustKeyboardInsets>
      <Text style={s.logo}>DU·ON</Text>
      <Text style={s.h1}>{t('evalTitle', { dog: dogName || t('yourDog') })}</Text>
      <Text style={s.muted}>{t('evalIntro')}</Text>
      {QUESTIONS.map((q) => [
        <Choices key={q.id} label={t(`q_${q.id}`)} hint={q.hint ? t(`q_${q.id}_hint`) : undefined} options={q.options.map((o) => [o, t(`q_${q.id}_${o}`)])} value={answers[q.id]} onChange={set(q.id)} invalid={errors.includes(q.id)} />,
        q.id === 'breedType' && answers.breedType === 'known' ? (
          <Field key="breed" label={t('breed')} value={answers.breed ?? ''} onChangeText={set('breed')} maxLength={BREED_MAX} invalid={errors.includes('breed')} />
        ) : null,
      ])}
      <Button label={t('saveProfile')} onPress={submit} disabled={busy} />
      <Text style={s.message} accessibilityLiveRegion="polite">{message}</Text>
    </ScrollView>
  );
}
