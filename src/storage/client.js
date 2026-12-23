import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js';
import {
  getAuth, sendSignInLinkToEmail, isSignInWithEmailLink, signInWithEmailLink,
  onAuthStateChanged, signOut,
} from 'https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js';
import {
  getFirestore, collection, getDocs, getDoc, doc, writeBatch,
} from 'https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js';
import { FIREBASE_CONFIG } from '../config.js';

const app = initializeApp(FIREBASE_CONFIG);
const auth = getAuth(app);
const db = getFirestore(app);

// Everything a person owns lives under people/{uid}; these are its sub-collections.
const OWNED = ['dogs', 'sessions', 'feedback', 'evaluations'];
// shortcut: one dog per person, stored under a fixed id; give dogs their own ids when a second dog is allowed.
const DOG_ID = 'principal';

// Thin adapter over the Firebase SDK, so auth-service.js can be tested with a fake.
export const firebase = {
  sendSignInLink: (email, url) => sendSignInLinkToEmail(auth, email, { url, handleCodeInApp: true }),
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
  // Person and dog are written together, so a half-saved profile cannot happen.
  async saveProfile(uid, person, dog) {
    const batch = writeBatch(db);
    batch.set(doc(db, 'people', uid), { ...person, updated_at: new Date() });
    batch.set(doc(db, 'people', uid, 'dogs', DOG_ID), { ...dog, updated_at: new Date() });
    await batch.commit();
  },
  // Firestore does not delete sub-collections with their parent, so each one is emptied here.
  async deleteMyData() {
    const uid = auth.currentUser?.uid;
    if (!uid) throw new Error('not signed in');
    const batch = writeBatch(db);
    for (const name of OWNED) {
      const snapshot = await getDocs(collection(db, 'people', uid, name));
      snapshot.forEach((d) => batch.delete(d.ref));
    }
    batch.delete(doc(db, 'people', uid));
    // shortcut: one batch holds at most 500 deletes, fine for one person's data today; split it if that grows.
    await batch.commit();
  },
};
