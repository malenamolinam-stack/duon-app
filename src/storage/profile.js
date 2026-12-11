import { firebase } from './client.js';
import { createProfileService } from './profile-service.js';

// The app's profile calls, bound to the real Firebase client.
export const { loadProfile, saveProfile } = createProfileService(firebase);
