import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeFirebase, createMemoryStorage } from './support/fake-firebase.js';

// The real client.js pulls the Firebase SDK from gstatic.com, which Node cannot load here.
// Swap it for the fake before auth.js is imported, so the app's real wiring runs.
const fake = createFakeFirebase();
mock.module('../src/storage/client.js', { namedExports: { firebase: fake } });
globalThis.window = { location: { origin: 'https://duon.example', pathname: '/app/' } };
globalThis.localStorage = createMemoryStorage();
const { sendSignInLink, signOut, deleteMyData } = await import('../src/storage/auth.js');

// Break: auth.js binds the auth service to the wrong client, so the app never reaches Firebase.
test('the app sign-in call reaches the Firebase client it is bound to', async () => {
  await sendSignInLink('ana@example.com');

  assert.deepEqual(fake.calls.sendSignInLink, [
    { email: 'ana@example.com', url: 'https://duon.example/app/' },
  ]);
});

// Break: the exported sign-out or delete-data function is not the one bound to the client.
test('the app sign-out and delete-data calls reach the Firebase client', async () => {
  await signOut();
  await deleteMyData();

  assert.equal(fake.calls.signOut, 1);
  assert.equal(fake.calls.deleteMyData, 1);
});
