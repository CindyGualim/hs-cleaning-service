import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import type { Auth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import type { Firestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import type { FirebaseStorage } from 'firebase/storage';

const {
  VITE_FIREBASE_API_KEY:             apiKey,
  VITE_FIREBASE_AUTH_DOMAIN:         authDomain,
  VITE_FIREBASE_PROJECT_ID:          projectId,
  VITE_FIREBASE_STORAGE_BUCKET:      storageBucket,
  VITE_FIREBASE_MESSAGING_SENDER_ID: messagingSenderId,
  VITE_FIREBASE_APP_ID:              appId,
} = import.meta.env;

// Only initialize when required credentials are present.
// Consumers that need Firebase check `firebaseReady` or do their own null checks.
export const firebaseReady = !!(apiKey && projectId);

const app = firebaseReady
  ? initializeApp({ apiKey, authDomain, projectId, storageBucket, messagingSenderId, appId })
  : null;

// Cast as non-nullable — each consumer that runs without credentials
// already has an explicit null/falsy guard before making any Firebase calls.
export const auth    = (app ? getAuth(app)      : null) as Auth;
export const db      = (app ? getFirestore(app) : null) as Firestore;
export const storage = (app ? getStorage(app)   : null) as FirebaseStorage;
