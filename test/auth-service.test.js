import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createAuthService } from '../src/storage/auth-service.js';
import { createFakeFirebase, createMemoryStorage } from './support/fake-firebase.js';

const PAGE = 'https://duon.example/app/';
const LINK = 'https://duon.example/app/?oobCode=abc&mode=signIn';
const noPrompt = () => assert.fail('should not ask for the email');

// Break: sendSignInLink stops asking for a link, sends the wrong return page, or forgets the address.
test('sendSignInLink asks Firebase for a link back to this page and remembers the address', async () => {
  const fake = createFakeFirebase();
  const storage = createMemoryStorage();
  const { sendSignInLink } = createAuthService(fake, () => PAGE, storage, noPrompt);

  assert.equal(await sendSignInLink('ana@example.com'), null);

  assert.deepEqual(fake.calls.sendSignInLink, [{ email: 'ana@example.com', url: PAGE }]);
  assert.equal(storage.getItem('duon.signInEmail'), 'ana@example.com');
});

// Break: a refused sign-in link is reported as success (null) instead of its error.
test('sendSignInLink returns the error when Firebase refuses the request', async () => {
  const providerError = new Error('auth/quota-exceeded');
  const fake = createFakeFirebase({ failWith: { sendSignInLink: providerError } });
  const { sendSignInLink } = createAuthService(fake, () => PAGE, createMemoryStorage(), noPrompt);

  assert.equal(await sendSignInLink('ana@example.com'), providerError);
});

// Break: finishSignIn tries to sign in on an ordinary page load.
test('finishSignIn does nothing when the page is not a sign-in link', async () => {
  const fake = createFakeFirebase({ signInLink: false });
  const { finishSignIn } = createAuthService(fake, () => PAGE, createMemoryStorage(), noPrompt);

  assert.equal(await finishSignIn(PAGE, 'confirm'), null);
  assert.deepEqual(fake.calls.signInWithLink, []);
});

// Break: the saved address is not used, or is left behind after signing in.
test('finishSignIn signs in with the saved address and then forgets it', async () => {
  const fake = createFakeFirebase({ signInLink: true });
  const storage = createMemoryStorage({ 'duon.signInEmail': 'ana@example.com' });
  const { finishSignIn } = createAuthService(fake, () => PAGE, storage, noPrompt);

  assert.equal(await finishSignIn(LINK, 'confirm'), null);

  assert.deepEqual(fake.calls.signInWithLink, [{ email: 'ana@example.com', href: LINK }]);
  assert.equal(storage.getItem('duon.signInEmail'), null);
});

// Break: a link opened in another browser cannot sign in, because nobody asks for the address.
test('finishSignIn asks for the address when the link is opened in another browser', async () => {
  const fake = createFakeFirebase({ signInLink: true });
  const asked = [];
  const ask = (message) => { asked.push(message); return ' ana@example.com '; };
  const { finishSignIn } = createAuthService(fake, () => PAGE, createMemoryStorage(), ask);

  await finishSignIn(LINK, 'Write your email');

  assert.deepEqual(asked, ['Write your email']);
  assert.deepEqual(fake.calls.signInWithLink, [{ email: 'ana@example.com', href: LINK }]);
});

// Break: an expired or reused link is reported as success.
test('finishSignIn returns the error when Firebase rejects the link', async () => {
  const providerError = new Error('auth/invalid-action-code');
  const fake = createFakeFirebase({ signInLink: true, failWith: { signInWithLink: providerError } });
  const storage = createMemoryStorage({ 'duon.signInEmail': 'ana@example.com' });
  const { finishSignIn } = createAuthService(fake, () => PAGE, storage, noPrompt);

  assert.equal(await finishSignIn(LINK, 'confirm'), providerError);
});

// Break: onAuthChange drops sign-outs, so the app never shows the sign-in form again.
test('onAuthChange reports both the signed-in user and signing out', () => {
  const fake = createFakeFirebase();
  const { onAuthChange } = createAuthService(fake, () => PAGE, createMemoryStorage(), noPrompt);
  const seen = [];
  onAuthChange((user) => seen.push(user));

  fake.emitAuthChange({ uid: 'u1' });
  fake.emitAuthChange(null);

  assert.deepEqual(seen, [{ uid: 'u1' }, null]);
});

// Break: signOut does not reach Firebase, so the session survives the button press.
test('signOut ends the Firebase session', async () => {
  const fake = createFakeFirebase();
  const { signOut } = createAuthService(fake, () => PAGE, createMemoryStorage(), noPrompt);

  await signOut();

  assert.equal(fake.calls.signOut, 1);
});

// Break: deleteMyData does not reach Firebase, or hides its error.
test('deleteMyData deletes through Firebase and returns its error', async () => {
  const providerError = new Error('permission-denied');
  const fake = createFakeFirebase({ failWith: { deleteMyData: providerError } });
  const { deleteMyData } = createAuthService(fake, () => PAGE, createMemoryStorage(), noPrompt);

  assert.equal(await deleteMyData(), providerError);
  assert.equal(fake.calls.deleteMyData, 1);
});
