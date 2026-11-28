import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from '../app.js';
import * as firebaseConfig from '../config/firebase.js';
import { User } from '../models/User.js';
import { Business } from '../models/Business.js';

describe('Module 2: Firebase Authentication & Business Profile', () => {
  const app = createApp();
  let usersStore = [];
  let businessesStore = [];

  beforeEach(() => {
    usersStore = [];
    businessesStore = [];
    vi.restoreAllMocks();

    vi.spyOn(User, 'findOne').mockImplementation(async (query) => {
      if (query.firebaseUid) {
        return usersStore.find((u) => u.firebaseUid === query.firebaseUid) || null;
      }
      if (query.email) {
        return usersStore.find((u) => u.email === query.email) || null;
      }
      return null;
    });

    vi.spyOn(User, 'create').mockImplementation(async (data) => {
      const doc = {
        _id: new mongoose.Types.ObjectId(),
        ...data,
        createdAt: new Date(),
        updatedAt: new Date(),
        save: async () => doc,
        toJSON() {
          return { ...this };
        },
      };
      usersStore.push(doc);
      return doc;
    });

    vi.spyOn(Business, 'findOne').mockImplementation(async (query) => {
      return (
        businessesStore.find((b) => String(b.ownerId) === String(query.ownerId)) || null
      );
    });

    vi.spyOn(Business, 'create').mockImplementation(async (data) => {
      const doc = {
        _id: new mongoose.Types.ObjectId(),
        notificationPreferences: {
          lowStock: true,
          marketingReminder: true,
          financialReminder: true,
          weeklySummary: true,
        },
        ...data,
        createdAt: new Date(),
        updatedAt: new Date(),
        save: async () => doc,
        toJSON() {
          return { ...this };
        },
      };
      businessesStore.push(doc);
      return doc;
    });
  });

  it('rejects missing, invalid, expired, and revoked Firebase tokens', async () => {
    const noToken = await request(app).get('/api/auth/me');
    expect(noToken.status).toBe(401);
    expect(noToken.body.error.code).toBe('UNAUTHORIZED');

    vi.spyOn(firebaseConfig, 'verifyFirebaseIdToken').mockRejectedValueOnce(
      new Error('Malformed token')
    );
    const invalid = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer bad-token');
    expect(invalid.status).toBe(401);
    expect(invalid.body.error.code).toBe('INVALID_TOKEN');

    vi.spyOn(firebaseConfig, 'verifyFirebaseIdToken').mockRejectedValueOnce({
      code: 'auth/id-token-expired',
    });
    const expired = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer expired-token');
    expect(expired.status).toBe(401);
    expect(expired.body.error.code).toBe('TOKEN_EXPIRED');

    vi.spyOn(firebaseConfig, 'verifyFirebaseIdToken').mockRejectedValueOnce({
      code: 'auth/id-token-revoked',
    });
    const revoked = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer revoked-token');
    expect(revoked.status).toBe(401);
    expect(revoked.body.error.code).toBe('TOKEN_REVOKED');
  });

  it('creates new MongoDB user from Firebase token, retrieves existing user, handles legacy email conflict, and logs out', async () => {
    vi.spyOn(firebaseConfig, 'verifyFirebaseIdToken').mockResolvedValue({
      uid: 'fb-uid-1',
      email: 'kavinda@freshmart.lk',
      name: 'Kavinda Perera',
      email_verified: true,
      picture: 'https://example.com/avatar.png',
      firebase: { sign_in_provider: 'google.com' },
    });

    const firstMe = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer valid-fb-token');

    expect(firstMe.status).toBe(200);
    expect(firstMe.body.data.user.firebaseUid).toBe('fb-uid-1');
    expect(firstMe.body.data.user.authProvider).toBe('google.com');
    expect(firstMe.body.data.business).toBeNull();
    expect(usersStore.length).toBe(1);

    // Second request retrieves existing user without creating duplicate
    const secondMe = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer valid-fb-token');
    expect(secondMe.status).toBe(200);
    expect(usersStore.length).toBe(1);

    // Different Firebase UID with same email -> 409 ACCOUNT_MIGRATION_REQUIRED
    vi.spyOn(firebaseConfig, 'verifyFirebaseIdToken').mockResolvedValueOnce({
      uid: 'fb-uid-different',
      email: 'kavinda@freshmart.lk',
      firebase: { sign_in_provider: 'password' },
    });
    const conflictRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer other-fb-token');
    expect(conflictRes.status).toBe(409);
    expect(conflictRes.body.error.code).toBe('ACCOUNT_MIGRATION_REQUIRED');

    // Logout revokes Firebase tokens
    const revokeSpy = vi
      .spyOn(firebaseConfig, 'revokeFirebaseUserTokens')
      .mockResolvedValueOnce(true);
    const logoutRes = await request(app)
      .post('/api/auth/logout')
      .set('Authorization', 'Bearer valid-fb-token');
    expect(logoutRes.status).toBe(200);
    expect(logoutRes.body.data.loggedOut).toBe(true);
    expect(revokeSpy).toHaveBeenCalledWith('fb-uid-1');
  });

  it('enforces business ownership using Firebase-authenticated MongoDB user', async () => {
    vi.spyOn(firebaseConfig, 'verifyFirebaseIdToken').mockResolvedValue({
      uid: 'fb-owner-1',
      email: 'owner@freshmart.lk',
      name: 'FreshMart Owner',
      email_verified: true,
      firebase: { sign_in_provider: 'password' },
    });

    const createRes = await request(app)
      .post('/api/business')
      .set('Authorization', 'Bearer owner-token')
      .send({
        businessName: 'FreshMart Grocery',
        businessType: 'Grocery Store',
        location: 'Deraniyagala, Sri Lanka',
        preferredLanguage: 'English',
        currency: 'LKR',
      });
    expect(createRes.status).toBe(201);
    expect(createRes.body.data.business.businessName).toBe('FreshMart Grocery');

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer owner-token');
    expect(meRes.status).toBe(200);
    expect(meRes.body.data.business.businessName).toBe('FreshMart Grocery');

    // Second business for same user -> 409
    const dupBiz = await request(app)
      .post('/api/business')
      .set('Authorization', 'Bearer owner-token')
      .send({
        businessName: 'Another Shop',
        businessType: 'Retail',
        location: 'Colombo',
      });
    expect(dupBiz.status).toBe(409);
  });
});
