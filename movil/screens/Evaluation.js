import { useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { Button, Choices, Field, s } from '../ui';
import { BREED_MAX, QUESTIONS, cleanEvaluation, findEvaluationErrors } from '../evaluation';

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
    if (found.length) return setMessage('Faltan respuestas: revisa las preguntas marcadas.');
    setBusy(true);
    setMessage('Guardando…');
    try {
      const clean = cleanEvaluation(answers);
      await save(clean);
      setMessage('');
      onSaved(clean);
    } catch (error) {
      console.error('Saving the evaluation failed:', error);
      setMessage('No pudimos guardar. Revisa tu conexión e inténtalo de nuevo.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={s.screen} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" automaticallyAdjustKeyboardInsets>
      <Text style={s.logo}>DU·ON</Text>
      <Text style={s.h1}>Conozcamos a {dogName || 'tu perro'}</Text>
      <Text style={s.muted}>No hay respuestas buenas o malas. Esto no es un consejo veterinario.</Text>
      {QUESTIONS.map((q) => [
        <Choices key={q.id} label={q.title} hint={q.hint} options={q.options} value={answers[q.id]} onChange={set(q.id)} invalid={errors.includes(q.id)} />,
        q.id === 'breedType' && answers.breedType === 'known' ? (
          <Field key="breed" label="¿Cuál es su raza?" value={answers.breed ?? ''} onChangeText={set('breed')} maxLength={BREED_MAX} invalid={errors.includes('breed')} />
        ) : null,
      ])}
      <Button label="Guardar" onPress={submit} disabled={busy} />
      <Text style={s.message} accessibilityLiveRegion="polite">{message}</Text>
    </ScrollView>
  );
}
