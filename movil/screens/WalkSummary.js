import { ScrollView, Text } from 'react-native';
import { Button, s } from '../ui';
import RouteMap from './RouteMap';
import { formatDistance, formatDuration, formatPace, formatSpeed } from '../walk.js';
import { locale, prefs, t } from '../prefs';

const when = (d) => d.toLocaleString(locale(), { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });

// A finished walk, as saved in Firestore: map and numbers.
export default function WalkSummary({ session, note, onBack }) {
  const { unit } = prefs();
  const km = session.meters / 1000;
  const moving = session.moving_ms ?? session.active_ms; // walks saved before 24 Dec have no moving time
  const pace = km >= 0.05 && moving > 0 ? moving / 60000 / km : null;
  const speed = moving > 0 ? km / (moving / 3600000) : 0;
  return (
    <ScrollView contentContainerStyle={s.screen}>
      <Text style={s.logo}>DU·ON</Text>
      <Text style={s.h1}>{t('yourWalk')}</Text>
      <Text style={s.muted}>{when(session.started_at)}</Text>
      <RouteMap segments={session.segments} />
      <Text style={s.label}>{t('distance')}: {formatDistance(session.meters, unit)}</Text>
      <Text style={s.label}>{t('time')}: {formatDuration(session.active_ms)}</Text>
      {session.moving_ms != null ? <Text style={s.label}>{t('movingTime')}: {formatDuration(session.moving_ms)}</Text> : null}
      <Text style={s.label}>{t('pace')}: {formatPace(pace, unit)}</Text>
      <Text style={s.label}>{t('speed')}: {formatSpeed(speed, unit)}</Text>
      {note ? <Text style={s.message} accessibilityLiveRegion="polite">{note}</Text> : null}
      <Button label={t('back')} secondary onPress={onBack} />
    </ScrollView>
  );
}
