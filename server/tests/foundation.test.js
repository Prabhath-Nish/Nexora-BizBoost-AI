import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';
import { toMinorUnits, fromMinorUnits, formatLKR } from '../utils/money.js';
import {
  colomboDateBoundary,
  buildDateRangeFilter,
  buildPaginationMeta,
  listQuerySchema,
} from '../utils/queryParams.js';

describe('Module 1: Backend Foundation', () => {
  const app = createApp();

  it('GET /api/health returns standardized success response', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toMatchObject({
      service: 'bizboost-ai-server',
      status: 'ok',
    });
    expect(typeof res.body.data.database).toBe('string');
  });

  it('returns standardized 404 error for unknown routes', async () => {
    const res = await request(app).get('/api/non-existent');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({
      success: false,
      error: {
        code: 'NOT_FOUND',
        message: 'Route not found: GET /api/non-existent',
      },
    });
  });

  it('converts LKR minor units accurately without floating-point drift', () => {
    expect(toMinorUnits(485000)).toBe(48500000);
    expect(toMinorUnits(19.99)).toBe(1999);
    expect(fromMinorUnits(28650000)).toBe(286500);
    expect(formatLKR(19850000)).toContain('198,500.00');
  });

  it('computes Asia/Colombo (UTC+05:30) date boundaries accurately', () => {
    const start = colomboDateBoundary('2026-11-28', false);
    const end = colomboDateBoundary('2026-11-28', true);
    // 2026-11-28 00:00:00+05:30 === 2026-11-27 18:30:00.000Z
    expect(start.toISOString()).toBe('2026-11-27T18:30:00.000Z');
    expect(end.toISOString()).toBe('2026-11-28T18:29:59.999Z');

    const range = buildDateRangeFilter('2026-11-01', '2026-11-30');
    expect(range.$gte).toBeInstanceOf(Date);
    expect(range.$lte).toBeInstanceOf(Date);
  });

  it('validates pagination query params and builds meta', () => {
    const parsed = listQuerySchema.parse({ page: '2', limit: '10', sortOrder: 'asc' });
    expect(parsed).toEqual({ page: 2, limit: 10, sortOrder: 'asc' });
    expect(buildPaginationMeta(2, 10, 35)).toEqual({
      page: 2,
      limit: 10,
      total: 35,
      totalPages: 4,
    });
  });
});
