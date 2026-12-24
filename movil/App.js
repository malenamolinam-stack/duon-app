import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as Linking from 'expo-linking';
import * as SecureStore from 'expo-secure-store';
import { createAuthService } from '../src/storage/auth-service.js';
import { createProfileService } from '../src/storage/profile-service.js';
import { firebase } from './firebase';
import { Button, Choices, color, s } from './ui';
import { prefs, setPrefs, t } from './prefs';
import SignIn from './screens/SignIn';
import Profile from './screens/Profile';
import Evaluation from './screens/Evaluation';
import Walk from './screens/Walk';
import WalkSummary from './screens/WalkSummary';
import History from './screens/History';
import * as tracker from './tracker';
import { toSession } from './walk.js';

// The emailed link goes back to the web address; on a phone with the app, the link opens the app instead.
const CONTINUE_URL = 'https://duon.com.mx/app/';
const storage = {
  getItem: (key) => SecureStore.getItem(key),
  setItem: (key, value) => SecureStore.setItem(key, value),
  removeItem: (key) => SecureStore.deleteItemAsync(key),
};
// shortcut: no way to type the email when the link is opened on another phone; the link only works on the phone that asked for it.
const auth = createAuthService(firebase, () => CONTINUE_URL, storage, () => null);
const profiles = createProfileService(firebase);

// Saves a finished walk that is still only on the phone. Returns the saved session, or null if there was none or it failed.
async function savePendingWalk(uid) {
  const walk = tracker.readWalk();
  if (!walk?.endedAt) return null;
  const session = toSession(walk);
  try {
    await firebase.saveSession(uid, session);
    tracker.forgetWalk();
    return session;
  } catch (error) {
    console.error('Saving the walk failed:', error);
    return null;
  }
}

async function finishFromLink(url) {
  if (!url) return;
  const error = await auth.finishSignIn(url);
  if (error) console.error('Sign-in from link failed:', error);
}

export default function App() {
  const [user, setUser] = useState(undefined); // undefined while Firebase checks, null when signed out
  const [data, setData] = useState(null); // { profile, evaluation } for the signed-in person
  const [screen, setScreen] = useState('home');
  const [loadError, setLoadError] = useState(false);
  const [shown, setShown] = useState(null); // { session, note } on the summary screen
  const [settings, setSettings] = useState(prefs); // language and unit; changing them redraws the app
  const loadSessions = useCallback(() => firebase.listSessions(user.uid), [user]);

  // Back home with a walk that could not be saved before (no signal): try again.
  useEffect(() => {
    if (user && screen === 'home') savePendingWalk(user.uid);
  }, [user, screen]);

  useEffect(() => {
    auth.onAuthChange(setUser);
    Linking.getInitialURL().then(finishFromLink);
    const subscription = Linking.addEventListener('url', ({ url }) => finishFromLink(url));
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    setData(null);
    setLoadError(false);
    if (!user) return;
    Promise.all([profiles.loadProfile(user.uid), firebase.getEvaluation(user.uid)])
      .then(([profile, evaluation]) => {
        setData({ profile, evaluation });
        const walk = tracker.readWalk();
        setScreen(!profile?.dog ? 'profile' : !evaluation ? 'evaluation' : walk && !walk.endedAt ? 'walk' : 'home');
      })
      .catch((error) => {
        console.error('Loading the profile failed:', error);
        setLoadError(true);
      });
  }, [user]);

  if (user === null) return <><StatusBar style="dark" /><SignIn sendSignInLink={auth.sendSignInLink} /></>;
  if (loadError) {
    return (
      <View style={s.screen}>
        <Text style={s.message}>{t('loadFailed')}</Text>
        <Button label={t('signOut')} secondary onPress={() => auth.signOut()} />
      </View>
    );
  }
  if (!user || !data) {
    return <View style={[s.screen, { justifyContent: 'center' }]}><ActivityIndicator color={color.green} size="large" /></View>;
  }

  if (screen === 'profile') {
    return (
      <Profile
        saved={data.profile}
        saveProfile={(profile) => profiles.saveProfile(user.uid, profile)}
        onSaved={(profile) => {
          setData((d) => ({ ...d, profile }));
          setScreen(data.evaluation ? 'home' : 'evaluation');
        }}
      />
    );
  }
  if (screen === 'evaluation') {
    return (
      <Evaluation
        dogName={data.profile?.dog?.name}
        saved={data.evaluation}
        save={(answers) => firebase.saveEvaluation(user.uid, answers)}
        onSaved={(evaluation) => {
          setData((d) => ({ ...d, evaluation }));
          setScreen('home');
        }}
      />
    );
  }

  if (screen === 'walk') {
    return (
      <Walk
        dogName={data.profile?.dog?.name}
        evaluation={data.evaluation}
        onBack={() => setScreen('home')}
        onFinished={async (walk) => {
          const saved = await savePendingWalk(user.uid);
          setShown({
            session: saved ?? toSession(walk),
            note: saved ? t('walkSaved') : t('walkKept'),
          });
          setScreen('summary');
        }}
      />
    );
  }
  if (screen === 'summary') return <WalkSummary {...shown} onBack={() => setScreen('home')} />;
  if (screen === 'history') {
    return (
      <History
        load={loadSessions}
        onOpen={(session) => {
          setShown({ session });
          setScreen('summary');
        }}
        onBack={() => setScreen('home')}
      />
    );
  }

  const { person, dog } = data.profile;
  return (
    <ScrollView contentContainerStyle={s.screen}>
      <StatusBar style="dark" />
      <Text style={s.logo}>DU·ON</Text>
      <Text style={s.h1}>{t('hello', { name: person.name })}</Text>
      <Text style={s.muted}>{t('ready', { dog: dog.name })}</Text>
      <Button label={t('goWalk')} onPress={() => setScreen('walk')} />
      <Button label={t('yourWalks')} secondary onPress={() => setScreen('history')} />
      <Choices label={t('language')} options={[['es', 'Español'], ['en', 'English']]} value={settings.lang} onChange={(lang) => setSettings(setPrefs({ lang }))} />
      <Choices label={t('unit')} options={[['km', t('unit_km')], ['mi', t('unit_mi')]]} value={settings.unit} onChange={(unit) => setSettings(setPrefs({ unit }))} />
      <Text style={[s.muted, { marginTop: 24 }]}>{t('signedIn')} {user.email}</Text>
      <Button label={t('editProfile')} secondary onPress={() => setScreen('profile')} />
      <Button label={t('editEvaluation')} secondary onPress={() => setScreen('evaluation')} />
      <Button label={t('signOut')} secondary onPress={() => auth.signOut()} />
    </ScrollView>
  );
}
