import { renderSignIn } from './screens/sign-in.js';
import { finishSignIn, onAuthChange, signOut } from './storage/auth.js';
import { currentStrings } from './i18n/strings.js';

const app = document.getElementById('app');

// Shows a short "you are signed in" screen with a sign-out button.
function showSignedIn(user) {
  const t = currentStrings();
  app.replaceChildren();

  const text = document.createElement('p');
  text.textContent = `${t.signedIn} ${user.email}`;

  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = t.signOut;
  // onAuthChange below shows the sign-in form again once this finishes.
  button.addEventListener('click', () => signOut());

  app.append(text, button);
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
