// Sign-in logic over a Firebase-shaped client (see client.js). Tests pass a fake,
// so this module never loads the Firebase SDK itself.
const EMAIL_KEY = 'duon.signInEmail';

export function createAuthService(
  client,
  getPageUrl = () => window.location.origin + window.location.pathname,
  storage = globalThis.localStorage,
  askEmail = (message) => globalThis.prompt(message),
) {
  // Sends a sign-in link to the address. Returns an error object, or null on success.
  async function sendSignInLink(email) {
    try {
      await client.sendSignInLink(email, getPageUrl());
      // Firebase needs the address again when the link comes back.
      storage.setItem(EMAIL_KEY, email);
      return null;
    } catch (error) {
      return error;
    }
  }

  // Completes sign-in when the page was opened from the emailed link.
  // Returns an error object, or null (also when the page is not a sign-in link).
  async function finishSignIn(href, confirmMessage) {
    if (!client.isSignInLink(href)) return null;
    // Opened in another browser: the address was not saved here, so ask for it.
    const email = storage.getItem(EMAIL_KEY) || askEmail(confirmMessage);
    if (!email) return null;
    try {
      await client.signInWithLink(email.trim(), href);
      storage.removeItem(EMAIL_KEY);
      return null;
    } catch (error) {
      return error;
    }
  }

  // Calls back with the signed-in user, or null when nobody is signed in.
  function onAuthChange(callback) {
    client.onAuthStateChanged((user) => callback(user ?? null));
  }

  async function signOut() {
    await client.signOut();
  }

  // Removes the profile and everything under it. Returns an error object, or null.
  // The sign-in account itself is removed separately, still to build.
  async function deleteMyData() {
    try {
      await client.deleteMyData();
      return null;
    } catch (error) {
      return error;
    }
  }

  return { sendSignInLink, finishSignIn, onAuthChange, signOut, deleteMyData };
}
