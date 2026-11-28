import { User } from '../models/User.js';
import { Business } from '../models/Business.js';
import { revokeFirebaseUserTokens } from '../config/firebase.js';
import { AppError } from '../utils/AppError.js';

function mapAuthProvider(signInProvider) {
  if (signInProvider === 'password') return 'password';
  if (signInProvider === 'google.com') return 'google.com';
  return 'unknown';
}

export async function findOrCreateFirebaseUser(decodedToken) {
  const firebaseUid = decodedToken.uid;
  const email = (decodedToken.email || '').toLowerCase().trim();

  if (!firebaseUid || !email) {
    throw new AppError(
      'Firebase token is missing required uid or email',
      401,
      'INVALID_TOKEN'
    );
  }

  let user = await User.findOne({ firebaseUid });

  if (user) {
    if (!user.isActive) {
      throw new AppError('This account has been disabled', 403, 'ACCOUNT_DISABLED');
    }

    const nextVerified = Boolean(decodedToken.email_verified);
    const nextPhoto = decodedToken.picture || user.profileImage || '';
    const nextName = decodedToken.name || user.name;

    if (
      user.emailVerified !== nextVerified ||
      user.profileImage !== nextPhoto ||
      user.name !== nextName
    ) {
      user.emailVerified = nextVerified;
      user.profileImage = nextPhoto;
      user.name = nextName;
      await user.save();
    }
    return user;
  }

  // Do not silently merge an existing legacy/different account by email alone
  const existingEmailUser = await User.findOne({ email });
  if (existingEmailUser) {
    throw new AppError(
      'An account with this email already exists and requires verified migration.',
      409,
      'ACCOUNT_MIGRATION_REQUIRED'
    );
  }

  const provider = mapAuthProvider(decodedToken.firebase?.sign_in_provider);
  const displayName =
    decodedToken.name || email.split('@')[0] || 'Business Owner';

  try {
    user = await User.create({
      firebaseUid,
      name: displayName,
      email,
      profileImage: decodedToken.picture || '',
      emailVerified: Boolean(decodedToken.email_verified),
      authProvider: provider,
      role: 'OWNER',
      isActive: true,
    });
    return user;
  } catch (err) {
    // Handle concurrent first-login creation race safely
    if (err?.code === 11000) {
      const winner = await User.findOne({ firebaseUid });
      if (winner) return winner;
    }
    throw err;
  }
}

export async function getMeWithBusiness(user) {
  const business = await Business.findOne({ ownerId: user._id });
  return {
    user: user.toJSON ? user.toJSON() : user,
    business: business ? (business.toJSON ? business.toJSON() : business) : null,
  };
}

export async function logoutFirebaseSession(firebaseUid) {
  await revokeFirebaseUserTokens(firebaseUid);
  return { loggedOut: true };
}
