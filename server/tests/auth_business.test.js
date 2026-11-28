import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from '../app.js';
import { User } from '../models/User.js';
import { Business } from '../models/Business.js';

describe('Module 2: Authentication & Business Profile', () => {
  const app = createApp();
  let usersStore = [];
  let businessesStore = [];

  beforeEach(() => {
    usersStore = [];
    businessesStore = [];
    vi.restoreAllMocks();

    vi.spyOn(User, 'findOne').mockImplementation((query) => {
      const found = usersStore.find((u) => u.email === query.email) || null;
      return {
        select: async () => found,
        then: (resolve) => resolve(found),
      };
    });

    vi.spyOn(User, 'findById').mockImplementation((id) => {
      const found = usersStore.find((u) => String(u._id) === String(id)) || null;
      return {
        select: async () => found,
        then: (resolve) => resolve(found),
      };
    });

    vi.spyOn(User, 'create').mockImplementation(async (data) => {
      const doc = {
        _id: new mongoose.Types.ObjectId(),
        ...data,
        createdAt: new Date(),
        updatedAt: new Date(),
        save: async () => doc,
        toJSON() {
          const { passwordHash, ...rest } = this;
          return rest;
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

  it('registers, prevents duplicate email, logs in, reads /me, changes password, and logs out', async () => {
    const regRes = await request(app).post('/api/auth/register').send({
      name: 'Kavinda Perera',
      email: 'Kavinda@FreshMart.lk',
      password: 'Password123!',
    });

    expect(regRes.status).toBe(201);
    expect(regRes.body.success).toBe(true);
    expect(regRes.body.data.token).toBeTruthy();
    expect(regRes.body.data.user.email).toBe('kavinda@freshmart.lk');
    expect(regRes.body.data.user.passwordHash).toBeUndefined();

    // Duplicate email
    const dupRes = await request(app).post('/api/auth/register').send({
      name: 'Kavinda 2',
      email: 'kavinda@freshmart.lk',
      password: 'Password123!',
    });
    expect(dupRes.status).toBe(409);
    expect(dupRes.body.error.code).toBe('EMAIL_EXISTS');

    // Wrong password
    const badLogin = await request(app).post('/api/auth/login').send({
      email: 'kavinda@freshmart.lk',
      password: 'WrongPassword',
    });
    expect(badLogin.status).toBe(401);

    // Valid login
    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'kavinda@freshmart.lk',
      password: 'Password123!',
    });
    expect(loginRes.status).toBe(200);
    const token = loginRes.body.data.token;

    // Protected /me without token
    const unauthMe = await request(app).get('/api/auth/me');
    expect(unauthMe.status).toBe(401);

    // Protected /me with token
    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);
    expect(meRes.status).toBe(200);
    expect(meRes.body.data.user.email).toBe('kavinda@freshmart.lk');

    // Change password
    const pwRes = await request(app)
      .put('/api/auth/password')
      .set('Authorization', `Bearer ${token}`)
      .send({
        currentPassword: 'Password123!',
        newPassword: 'NewPassword456!',
      });
    expect(pwRes.status).toBe(200);
    expect(pwRes.body.data.passwordUpdated).toBe(true);

    // Logout
    const logoutRes = await request(app)
      .post('/api/auth/logout')
      .set('Authorization', `Bearer ${token}`);
    expect(logoutRes.status).toBe(200);
    expect(logoutRes.body.data.loggedOut).toBe(true);
  });

  it('creates, enforces 1-per-user, fetches, and updates Business profile', async () => {
    const regRes = await request(app).post('/api/auth/register').send({
      name: 'Kavinda Perera',
      email: 'owner@freshmart.lk',
      password: 'Password123!',
    });
    const token = regRes.body.data.token;

    // Fetch before creating -> 404
    const missingBiz = await request(app)
      .get('/api/business')
      .set('Authorization', `Bearer ${token}`);
    expect(missingBiz.status).toBe(404);

    // Create business
    const createRes = await request(app)
      .post('/api/business')
      .set('Authorization', `Bearer ${token}`)
      .send({
        businessName: 'FreshMart Grocery',
        businessType: 'Grocery Store',
        location: 'Deraniyagala, Sri Lanka',
        preferredLanguage: 'English',
        currency: 'LKR',
      });
    expect(createRes.status).toBe(201);
    expect(createRes.body.data.business.businessName).toBe('FreshMart Grocery');

    // Duplicate business for same user -> 409
    const dupBiz = await request(app)
      .post('/api/business')
      .set('Authorization', `Bearer ${token}`)
      .send({
        businessName: 'Second Shop',
        businessType: 'Retail',
        location: 'Colombo',
      });
    expect(dupBiz.status).toBe(409);

    // Update business
    const updateRes = await request(app)
      .put('/api/business')
      .set('Authorization', `Bearer ${token}`)
      .send({
        preferredLanguage: 'Sinhala',
        weeklyGoal: 'Increase weekend rice & tea sales',
      });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.business.preferredLanguage).toBe('Sinhala');
  });
});
