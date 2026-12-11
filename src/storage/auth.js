import { firebase } from './client.js';
import { createAuthService } from './auth-service.js';

// The app's auth calls, bound to the real Firebase client.
export const { sendSignInLink, finishSignIn, onAuthChange, signOut, deleteMyData } =
  createAuthService(firebase);
