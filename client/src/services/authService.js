import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  sendPasswordResetEmail,
  sendEmailVerification,
  updateProfile,
  signOut,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
} from 'firebase/auth';
import { auth, googleProvider, isFirebaseConfigured } from '../config/firebase';

export function mapFirebaseAuthError(err) {
  const code = err?.code || '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password. Please check and try again.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists.';
    case 'auth/weak-password':
      return 'Password should be at least 6 characters.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a few minutes and try again.';
    case 'auth/popup-closed-by-user':
      return 'Google Sign-In was cancelled before completion.';
    case 'auth/unauthorized-domain': {
      const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
      return `Google Sign-In is blocked on "${host}". Add "${host}" in Firebase Console -> Authentication -> Settings -> Authorized domains.`;
    }
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection.';
    default:
      return err?.message || 'Authentication failed. Please try again.';
  }
}

function assertConfigured() {
  if (!isFirebaseConfigured() || !auth) {
    throw new Error(
      'Firebase is not configured. Add VITE_FIREBASE_* keys to client/.env or use Offline Demo Mode.'
    );
  }
}

export async function getFreshIdToken(forceRefresh = false) {
  if (!auth?.currentUser) return null;
  return auth.currentUser.getIdToken(forceRefresh);
}

export async function loginWithEmail(email, password, rememberMe = true) {
  assertConfigured();
  await setPersistence(
    auth,
    rememberMe ? browserLocalPersistence : browserSessionPersistence
  );
  const cred = await signInWithEmailAndPassword(auth, email, password);
  const idToken = await cred.user.getIdToken();
  return { user: cred.user, idToken };
}

export async function registerWithEmail({ name, email, password }) {
  assertConfigured();
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(cred.user, { displayName: name });
  try {
    await sendEmailVerification(cred.user);
  } catch {
    // Non-blocking if email verification quota/config is restricted
  }
  const idToken = await cred.user.getIdToken(true);
  return { user: cred.user, idToken };
}

export async function loginWithGoogle() {
  assertConfigured();
  try {
    const cred = await signInWithPopup(auth, googleProvider);
    const idToken = await cred.user.getIdToken();
    return { user: cred.user, idToken, redirected: false };
  } catch (err) {
    if (err?.code === 'auth/popup-blocked') {
      await signInWithRedirect(auth, googleProvider);
      return { user: null, idToken: null, redirected: true };
    }
    throw err;
  }
}

export async function handleGoogleRedirectResult() {
  if (!isFirebaseConfigured() || !auth) return null;
  const result = await getRedirectResult(auth);
  return result?.user || null;
}

export async function resetPassword(email) {
  assertConfigured();
  await sendPasswordResetEmail(auth, email);
}

export async function logoutUser() {
  if (isFirebaseConfigured() && auth) {
    await signOut(auth);
  }
}
