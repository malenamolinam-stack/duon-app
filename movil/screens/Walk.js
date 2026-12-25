import { useEffect, useState } from 'react';
import { ScrollView, Switch, Text, View } from 'react-native';
import { Button, Choices, HoldButton, color, s } from '../ui';
import { allowedPlans, phaseAt, planById } from '../intervals';
import * as Location from 'expo-location';
import { fetchWeather } from '../weather';
import * as tracker from '../tracker';
import { setVoiceOn, voiceOn } from '../voice';
import { formatDistance, formatDuration, formatPace, formatSpeed, speedNow, walkStats } from '../walk.js';
import { prefs, t } from '../prefs';

// The walk in progress: Empezar, Pausar, Seguir, Terminar, with live time, distance, pace and speed.
// `onFinished(walk)` gets the finished walk read back from the phone.
// A routine reads like "4 × (4 min caminar + 1 min trotar)".
const planLabel = (p) => (p.steps ? `${p.repeat} × (${p.steps.map(([k, m]) => `${m} min ${t(`kind_${k}`)}`).join(' + ')})` : t(`plan_${p.id}`));

export default function Walk({ dogName, evaluation, onFinished, onBack }) {
  const [walk, setWalk] = useState(() => tracker.readWalk());
  const [now, setNow] = useState(Date.now());
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [voice, setVoice] = useState(voiceOn);
  const [plan, setPlan] = useState('walk');
  const [weather, setWeather] = useState(null);

  // Weather where they are, only if location was already allowed (Empezar asks for it).
  useEffect(() => {
    if (walk) return;
    (async () => {
      if (!(await Location.getForegroundPermissionsAsync()).granted) return;
      const here = (await Location.getLastKnownPositionAsync()) ?? (await Location.getCurrentPositionAsync());
      const { lang, unit } = prefs();
      setWeather(await fetchWeather(here.coords.latitude, here.coords.longitude, lang, unit === 'mi'));
    })().catch((error) => console.error('Weather location failed:', error));
  }, []);
  const running = walk && !walk.endedAt && !walk.paused;
  const paused = walk && !walk.endedAt && walk.paused;

  useEffect(() => {
    const off = tracker.onPoints(() => setWalk(tracker.readWalk()));
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => {
      off();
      clearInterval(timer);
    };
  }, []);

  async function act(step) {
    setBusy(true);
    setMessage('');
    try {
      await step();
    } catch (error) {
      console.error('Walk step failed:', error);
      setMessage(t('gpsFailed'));
    } finally {
      setWalk(tracker.readWalk());
      setBusy(false);
    }
  }

  const begin = () => act(async () => {
    if (!(await tracker.askPermission())) {
      setMessage(t('needAlways'));
      return;
    }
    await tracker.start(plan);
  });
  const end = () => act(async () => onFinished(await tracker.finish()));

  const { unit } = prefs();
  const stats = walk && !walk.endedAt ? walkStats(walk, now) : null;
  const kmh = stats && running ? speedNow(walk, now) : 0;
  const phase = stats && phaseAt(planById(walk.plan), stats.activeMs);
  return (
    <ScrollView contentContainerStyle={s.screen}>
      <Text style={s.logo}>DU·ON</Text>
      <Text style={s.h1}>{running ? t('walking') : paused ? t('paused') : t('goOutWith', { dog: dogName || t('yourDog') })}</Text>
      {stats ? (
        <View accessibilityLiveRegion="polite" style={{ marginBottom: 16 }}>
          <Text style={[s.h1, { fontSize: 48 }]}>{formatDuration(stats.activeMs)}</Text>
          {phase ? (
            <Text style={[s.h1, { color: color.green }]}>
              {phase.done ? t('routineDone') : `${t(`now_${phase.kind}`)} · ${t('left', { time: formatDuration(phase.leftMs) })}`}
            </Text>
          ) : null}
          <Text style={s.label}>{t('distance')}: {formatDistance(stats.meters, unit)}</Text>
          {kmh ? (
            <>
              <Text style={s.label}>{t('pace')}: {formatPace(60 / kmh, unit)}</Text>
              <Text style={s.label}>{t('speed')}: {formatSpeed(kmh, unit)}</Text>
            </>
          ) : running ? (
            <Text style={s.label}>{t('stopped')}</Text>
          ) : null}
        </View>
      ) : (
        <Text style={s.muted}>{t('walkIntro')}</Text>
      )}
      {walk?.endedAt ? (
        <Text style={s.message}>{t('pendingWalk')}</Text>
      ) : null}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <Text style={s.label} nativeID="voz">{t('voiceCues')}</Text>
        <Switch
          accessibilityLabelledBy="voz"
          accessibilityLabel={t('voiceCues')}
          value={voice}
          onValueChange={(on) => { setVoiceOn(on); setVoice(on); }}
        />
      </View>
      {!walk && weather ? (
        <View style={{ marginBottom: 16 }} accessibilityLiveRegion="polite">
          <Text style={s.label}>{weather.text}</Text>
          <Text style={s.muted}>{t('weatherNow', weather)}</Text>
          {weather.hot ? <Text style={s.message}>{t('hotWarning', { dog: dogName || t('yourDog') })}</Text> : null}
        </View>
      ) : null}
      {!walk ? (
        <Choices label={t('planLabel')} hint={t('planHint')} options={allowedPlans(evaluation).map((p) => [p.id, planLabel(p)])} value={plan} onChange={setPlan} />
      ) : null}
      {!walk ? <Button label={t('start')} onPress={begin} disabled={busy} /> : null}
      {running ? <Button label={t('pause')} secondary onPress={() => act(tracker.pause)} disabled={busy} /> : null}
      {paused ? <Button label={t('resume')} onPress={() => act(tracker.resume)} disabled={busy} /> : null}
      {running || paused ? (
        // Held for 1.5 s so a touch in the pocket can't end the walk.
        <HoldButton label={t('finish')} hint={t('finishHint')} onTap={() => setMessage(t('finishTap'))} onDone={end} disabled={busy} />
      ) : null}
      {!running && !paused ? <Button label={t('back')} secondary onPress={onBack} disabled={busy} /> : null}
      <Text style={s.message} accessibilityLiveRegion="polite">{message}</Text>
    </ScrollView>
  );
}
