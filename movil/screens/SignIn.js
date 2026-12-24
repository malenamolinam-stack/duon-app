import { useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { Button, Field, s } from '../ui';
import { t } from '../prefs';

// Asks for the email and sends the sign-in link. `sendSignInLink` returns an error or null.
export default function SignIn({ sendSignInLink }) {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function send() {
    const address = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) {
      setMessage(t('invalidEmail'));
      return;
    }
    setBusy(true);
    const error = await sendSignInLink(address);
    setBusy(false);
    if (error) console.error('Sign-in link failed:', error);
    setMessage(error
      ? t('error')
      : t('signInSent'));
  }

  return (
    <ScrollView contentContainerStyle={s.screen} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" automaticallyAdjustKeyboardInsets>
      <Text style={s.logo}>DU·ON</Text>
      <Text style={s.h1}>{t('title')}</Text>
      <Text style={s.muted}>{t('intro')}</Text>
      <Field
        label={t('emailLabel')}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        textContentType="emailAddress"
        onSubmitEditing={send}
      />
      <Button label={busy ? t('sending') : t('send')} onPress={send} disabled={busy} />
      <Text style={s.message} accessibilityLiveRegion="polite">{message}</Text>
    </ScrollView>
  );
}
