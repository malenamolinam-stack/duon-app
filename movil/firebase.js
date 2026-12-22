// The phone's Firebase client: same project, same data and same shape as the web's src/storage/client.js,
// so the shared services in src/storage work unchanged.
import { initializeApp } from 'firebase/app';
import {
  initializeAuth, getReactNativePersistence, sendSignInLinkToEmail, isSignInWithEmailLink,
  signInWithEmailLink, onAuthStateChanged, signOut,
} from 'firebase/auth';
import { getFirestore, doc, getDoc, setDoc, writeBatch } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FIREBASE_CONFIG } from '../src/config.js';

const app = initializeApp(FIREBASE_CONFIG);
// Keeps the person signed in between app launches.
const auth = initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });
const db = getFirestore(app);

const APP_ID = 'mx.com.duon.app';
// Firebase Hosting's own domain: the emailed link opens the app through it (Dynamic Links are gone).
const LINK_DOMAIN = `${FIREBASE_CONFIG.projectId}.firebaseapp.com`;
const DOG_ID = 'principal'; // same fixed id as the web

export const firebase = {
  sendSignInLink: (email, url) => sendSignInLinkToEmail(auth, email, {
    url,
    handleCodeInApp: true,
    iOS: { bundleId: APP_ID },
    android: { packageName: APP_ID, installApp: false },
    linkDomain: LINK_DOMAIN,
  }),
  isSignInLink: (href) => isSignInWithEmailLink(auth, href),
  signInWithLink: (email, href) => signInWithEmailLink(auth, email, href),
  onAuthStateChanged: (callback) => onAuthStateChanged(auth, callback),
  signOut: () => signOut(auth),
  async getProfile(uid) {
    const [person, dog] = await Promise.all([
      getDoc(doc(db, 'people', uid)),
      getDoc(doc(db, 'people', uid, 'dogs', DOG_ID)),
    ]);
    return person.exists() ? { person: person.data(), dog: dog.exists() ? dog.data() : null } : null;
  },
  async saveProfile(uid, person, dog) {
    const batch = writeBatch(db);
    batch.set(doc(db, 'people', uid), { ...person, updated_at: new Date() });
    batch.set(doc(db, 'people', uid, 'dogs', DOG_ID), { ...dog, updated_at: new Date() });
    await batch.commit();
  },
  async getEvaluation(uid) {
    const snapshot = await getDoc(doc(db, 'people', uid, 'evaluations', 'inicial'));
    return snapshot.exists() ? snapshot.data() : null;
  },
  saveEvaluation: (uid, answers) =>
    setDoc(doc(db, 'people', uid, 'evaluations', 'inicial'), { ...answers, updated_at: new Date() }),
};
