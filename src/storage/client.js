import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js';
import {
  getAuth, sendSignInLinkToEmail, isSignInWithEmailLink, signInWithEmailLink,
  onAuthStateChanged, signOut,
} from 'https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js';
import {
  getFirestore, collection, getDocs, doc, writeBatch,
} from 'https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js';
import { FIREBASE_CONFIG } from '../config.js';

const app = initializeApp(FIREBASE_CONFIG);
const auth = getAuth(app);
const db = getFirestore(app);

// Everything a person owns lives under people/{uid}; these are its sub-collections.
const OWNED = ['dogs', 'sessions', 'feedback'];

// Thin adapter over the Firebase SDK, so auth-service.js can be tested with a fake.
export const firebase = {
  sendSignInLink: (email, url) => sendSignInLinkToEmail(auth, email, { url, handleCodeInApp: true }),
  isSignInLink: (href) => isSignInWithEmailLink(auth, href),
  signInWithLink: (email, href) => signInWithEmailLink(auth, email, href),
  onAuthStateChanged: (callback) => onAuthStateChanged(auth, callback),
  signOut: () => signOut(auth),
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
