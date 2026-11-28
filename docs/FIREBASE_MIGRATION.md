# BizBoost AI — Firebase Authentication & Migration Guide

## 1. Firebase Console Setup (Manual Steps)
1. Go to [Firebase Console](https://console.firebase.google.com/) and create or select your project.
2. Navigate to **Authentication -> Sign-in method** and enable:
   - **Email/Password**
   - **Google** (configure support email)
3. Under **Authentication -> Settings -> Authorized domains**, add your frontend domains (`localhost` for dev, plus your production domain).
4. **Frontend Web App Keys:** Go to **Project Settings -> General -> Your apps -> Web app** and copy the config values into `client/.env`:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`
5. **Backend Admin SDK Service Account:** Go to **Project Settings -> Service accounts -> Generate new private key**, and copy into `server/.env`:
   - `FIREBASE_PROJECT_ID`
   - `FIREBASE_CLIENT_EMAIL`
   - `FIREBASE_PRIVATE_KEY` (keep `\n` escaped in `.env`)

## 2. Existing Account Migration Strategy (Legacy bcrypt/JWT -> Firebase)
To preserve existing `Business`, `Product`, `FinancialTransaction`, `MarketingPlan`, and `Notification` records without data loss or unsafe email-only merging:
1. **No automatic silent merges:** `auth.service.js` rejects unlinked email collisions with `409 ACCOUNT_MIGRATION_REQUIRED` so an unverified account cannot hijack a legacy owner's business.
2. **Non-destructive migration script (run by ops when ready):**
   - Query legacy `users` lacking `firebaseUid`.
   - Create corresponding Firebase Auth users via `admin.auth().createUser({ email, displayName, emailVerified: false })` (without copying bcrypt hashes or plaintext passwords).
   - Send a Firebase password-reset link (`generatePasswordResetLink`) so legacy owners set a new password directly in Firebase.
   - Store the resulting `firebaseUid` on the existing MongoDB `User` document—preserving `_id` and `Business.ownerId` intact.
