import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as Linking from 'expo-linking';
import * as SecureStore from 'expo-secure-store';
import { createAuthService } from '../src/storage/auth-service.js';
import { createProfileService } from '../src/storage/profile-service.js';
import { firebase } from './firebase';
import { Button, color, s } from './ui';
import SignIn from './screens/SignIn';
import Profile from './screens/Profile';
import Evaluation from './screens/Evaluation';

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
        setScreen(!profile?.dog ? 'profile' : !evaluation ? 'evaluation' : 'home');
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
        <Text style={s.message}>No pudimos cargar tus datos. Revisa tu conexión.</Text>
        <Button label="Salir" secondary onPress={() => auth.signOut()} />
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

  const { person, dog } = data.profile;
  return (
    <ScrollView contentContainerStyle={s.screen}>
      <StatusBar style="dark" />
      <Text style={s.logo}>DU·ON</Text>
      <Text style={s.h1}>Hola, {person.name}</Text>
      <Text style={s.muted}>Ya tenemos tu perfil, el de {dog.name} y su evaluación inicial. El paseo con GPS llega en la siguiente parte.</Text>
      <Text style={s.muted}>Entraste como {user.email}</Text>
      <Button label="Editar perfil" secondary onPress={() => setScreen('profile')} />
      <Button label="Editar evaluación" secondary onPress={() => setScreen('evaluation')} />
      <Button label="Salir" secondary onPress={() => auth.signOut()} />
    </ScrollView>
  );
}
