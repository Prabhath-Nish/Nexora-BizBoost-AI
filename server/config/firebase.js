import admin from 'firebase-admin';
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
    if (admin.apps.length > 0) {
      firebaseApp = admin.app();
    } else {
      firebaseApp = admin.initializeApp({
        credential: admin.credential.cert({
          projectId: env.FIREBASE_PROJECT_ID,
          clientEmail: env.FIREBASE_CLIENT_EMAIL,
          privateKey: env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
        }),
      });
    }
  }

  return admin.auth(firebaseApp);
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
