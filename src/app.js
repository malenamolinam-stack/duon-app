import { renderSignIn } from './screens/sign-in.js';
import { renderProfile } from './screens/profile.js';
import { finishSignIn, onAuthChange, signOut } from './storage/auth.js';
import { currentStrings } from './i18n/strings.js';

const app = document.getElementById('app');

// Shows who is signed in, a sign-out button and the profile form.
function showSignedIn(user) {
  const t = currentStrings();
  app.replaceChildren();

  const bar = document.createElement('div');
  bar.className = 'signed-in';
  const text = document.createElement('p');
  text.className = 'muted';
  text.textContent = `${t.signedIn} ${user.email}`;

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'secondary';
  button.textContent = t.signOut;
  // onAuthChange below shows the sign-in form again once this finishes.
  button.addEventListener('click', () => signOut());

  const profile = document.createElement('section');
  bar.append(text, button);
  app.append(bar, profile);
  renderProfile(profile, user.uid);
}

async function start() {
  // When opened from the emailed link, finish signing in, then drop the one-time code from the address bar.
  const error = await finishSignIn(window.location.href, currentStrings().confirmEmail);
  if (error) console.error('Sign-in from link failed:', error);
  if (window.location.search) history.replaceState(null, '', window.location.pathname);

  // Fires once at start (signed in or not) and again on every change.
  onAuthChange((user) => (user ? showSignedIn(user) : renderSignIn(app)));
}

start();
