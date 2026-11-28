import { getApps, initializeApp, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { env } from './env.js';
import { AppError } from '../utils/AppError.js';

let firebaseApp = null;

export function isFirebaseConfigured() {
  return Boolean(
    env.FIREBASE_PROJECT_ID && env.FIREBASE_CLIENT_EMAIL && env.FIREBASE_PRIVATE_KEY
  );
}

export function getFirebaseAuth() {
  if (!isFirebaseConfigured()) {
    throw new AppError(
      'Firebase Admin SDK is not configured on the server',
      503,
      'FIREBASE_NOT_CONFIGURED'
    );
  }

  if (!firebaseApp) {
    const existingApps = getApps();
    if (existingApps.length > 0) {
      firebaseApp = existingApps[0];
    } else {
      firebaseApp = initializeApp({
        credential: cert({
          projectId: env.FIREBASE_PROJECT_ID,
          clientEmail: env.FIREBASE_CLIENT_EMAIL,
          privateKey: env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
        }),
      });
    }
  }

  return getAuth(firebaseApp);
}

export async function verifyFirebaseIdToken(idToken) {
  const auth = getFirebaseAuth();
  return auth.verifyIdToken(idToken, true);
}

export async function revokeFirebaseUserTokens(uid) {
  if (!isFirebaseConfigured() || !uid) return false;
  const auth = getFirebaseAuth();
  await auth.revokeRefreshTokens(uid);
  return true;
}
