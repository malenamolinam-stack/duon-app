import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text } from 'react-native';
import { Button, s } from '../ui';
import { formatDistance, formatDuration } from '../walk.js';
import { locale, prefs, t } from '../prefs';

const day = (d) => d.toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'short' });

// The person's past walks, newest first. `load()` returns them; tapping one opens it.
export default function History({ load, onOpen, onBack }) {
  const [sessions, setSessions] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    load().then(setSessions).catch((error) => {
      console.error('Loading walks failed:', error);
      setFailed(true);
    });
  }, [load]);

  return (
    <ScrollView contentContainerStyle={s.screen}>
      <Text style={s.logo}>DU·ON</Text>
      <Text style={s.h1}>{t('yourWalks')}</Text>
      {failed ? <Text style={s.message}>{t('walksFailed')}</Text> : null}
      {sessions === null && !failed ? <Text style={s.muted}>{t('loading')}</Text> : null}
      {sessions?.length === 0 ? <Text style={s.muted}>{t('noWalks')}</Text> : null}
      {sessions?.map((session) => (
        <Pressable key={session.id} accessibilityRole="button" onPress={() => onOpen(session)} style={s.option}>
          <Text style={s.optionText}>
            {day(session.started_at)} · {formatDistance(session.meters, prefs().unit)} · {formatDuration(session.active_ms)}
          </Text>
        </Pressable>
      ))}
      <Button label={t('back')} secondary onPress={onBack} />
    </ScrollView>
  );
}
