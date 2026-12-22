import { useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { Button, Field, s } from '../ui';

// Asks for the email and sends the sign-in link. `sendSignInLink` returns an error or null.
export default function SignIn({ sendSignInLink }) {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function send() {
    const address = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) {
      setMessage('Escribe un correo válido.');
      return;
    }
    setBusy(true);
    const error = await sendSignInLink(address);
    setBusy(false);
    if (error) console.error('Sign-in link failed:', error);
    setMessage(error
      ? 'No pudimos enviar el enlace. Inténtalo de nuevo.'
      : 'Revisa tu correo en este teléfono y abre el enlace: te traerá de vuelta a DU·ON.');
  }

  return (
    <ScrollView contentContainerStyle={s.screen} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" automaticallyAdjustKeyboardInsets>
      <Text style={s.logo}>DU·ON</Text>
      <Text style={s.h1}>Entra a DU·ON</Text>
      <Text style={s.muted}>Escribe tu correo y te enviaremos un enlace para entrar. No necesitas contraseña.</Text>
      <Field
        label="Correo electrónico"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        textContentType="emailAddress"
        onSubmitEditing={send}
      />
      <Button label={busy ? 'Enviando…' : 'Enviar enlace'} onPress={send} disabled={busy} />
      <Text style={s.message} accessibilityLiveRegion="polite">{message}</Text>
    </ScrollView>
  );
}
