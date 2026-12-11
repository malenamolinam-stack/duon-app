// In-memory stand-in for the Firebase adapter in src/storage/client.js.
// It records each call so tests can assert what the app asked for.
export function createFakeFirebase({ failWith = {}, signInLink = false, profile = null } = {}) {
  const calls = { sendSignInLink: [], signInWithLink: [], signOut: 0, deleteMyData: 0, saveProfile: [] };
  const listeners = [];
  const maybeFail = (name) => { if (failWith[name]) throw failWith[name]; };
  return {
    calls,
    // Lets a test play the part of Firebase reporting a sign-in change.
    emitAuthChange(user) {
      for (const listener of listeners) listener(user);
    },
    async sendSignInLink(email, url) {
      calls.sendSignInLink.push({ email, url });
      maybeFail('sendSignInLink');
    },
    isSignInLink: () => signInLink,
    async signInWithLink(email, href) {
      calls.signInWithLink.push({ email, href });
      maybeFail('signInWithLink');
    },
    onAuthStateChanged(listener) {
      listeners.push(listener);
    },
    async signOut() {
      calls.signOut += 1;
    },
    async getProfile(uid) {
      return profile && profile.uid === uid ? profile.data : null;
    },
    async saveProfile(uid, person, dog) {
      calls.saveProfile.push({ uid, person, dog });
      maybeFail('saveProfile');
    },
    async deleteMyData() {
      calls.deleteMyData += 1;
      maybeFail('deleteMyData');
    },
  };
}

// Minimal localStorage stand-in.
export function createMemoryStorage(initial = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
  };
}
