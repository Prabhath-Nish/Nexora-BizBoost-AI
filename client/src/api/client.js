import { getFreshIdToken } from '../services/authService';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

let unauthorizedHandler = null;

export function setUnauthorizedHandler(fn) {
  unauthorizedHandler = fn;
}

async function request(path, options = {}, retried = false, overrideToken = null) {
  const token = overrideToken || (await getFreshIdToken(false));
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });
  } catch {
    const isRemoteBrowser =
      typeof window !== 'undefined' &&
      window.location.hostname !== 'localhost' &&
      window.location.hostname !== '127.0.0.1';
    if (isRemoteBrowser && API_BASE.includes('localhost')) {
      throw new Error(
        `Backend API URL is not configured for production (${API_BASE}). Set VITE_API_BASE_URL in Vercel Environment Variables to your live Render backend URL (ending in /api) and redeploy.`
      );
    }
    if (isRemoteBrowser) {
      throw new Error(
        `Cannot reach the BizBoost AI backend (${API_BASE}). If the server is starting up on Render, wait 20-30s and retry; otherwise check Render CORS_ORIGIN settings.`
      );
    }
    throw new Error(
      `Cannot connect to the BizBoost AI backend (${API_BASE}). Please ensure the server is running.`
    );
  }

  if (res.status === 401 && !retried && token) {
    // Attempt a single forced Firebase token refresh before signing out
    const refreshed = await getFreshIdToken(true);
    if (refreshed) {
      return request(path, options, true, refreshed);
    }
  }

  if (res.status === 401 && unauthorizedHandler) {
    unauthorizedHandler();
  }

  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('text/csv')) {
    const text = await res.text();
    if (!res.ok) throw new Error('Failed to export CSV');
    return text;
  }

  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.success === false) {
    const err = new Error(json?.error?.message || `Request failed (${res.status})`);
    err.code = json?.error?.code || 'REQUEST_FAILED';
    err.status = res.status;
    throw err;
  }

  return json.data;
}

export const api = {
  auth: {
    me: () => request('/auth/me'),
    logout: () => request('/auth/logout', { method: 'POST' }),
  },
  business: {
    create: (body) => request('/business', { method: 'POST', body: JSON.stringify(body) }),
    get: () => request('/business'),
    update: (body) => request('/business', { method: 'PUT', body: JSON.stringify(body) }),
  },
  dashboard: {
    overview: (range = 'thisMonth') => request(`/dashboard?range=${encodeURIComponent(range)}`),
    financialAnalytics: (range = 'thisMonth') =>
      request(`/analytics/financial?range=${encodeURIComponent(range)}`),
  },
  products: {
    list: () => request('/products?limit=100'),
    create: (body) => request('/products', { method: 'POST', body: JSON.stringify(body) }),
    update: (id, body) => request(`/products/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    archive: (id) => request(`/products/${id}`, { method: 'DELETE' }),
    moveStock: (id, body) =>
      request(`/products/${id}/stock`, { method: 'POST', body: JSON.stringify(body) }),
    history: () => request('/inventory/history?limit=100'),
  },
  transactions: {
    list: () => request('/transactions?limit=100'),
    create: (body) => request('/transactions', { method: 'POST', body: JSON.stringify(body) }),
    update: (id, body) =>
      request(`/transactions/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    remove: (id) => request(`/transactions/${id}`, { method: 'DELETE' }),
    addPayment: (id, body) =>
      request(`/transactions/${id}/payments`, { method: 'POST', body: JSON.stringify(body) }),
    exportCsv: () => request('/finance/reports?period=monthly&format=csv'),
  },
  marketing: {
    listPlans: () => request('/marketing/plans?limit=10'),
    createPlan: (body) =>
      request('/marketing/plans', { method: 'POST', body: JSON.stringify(body) }),
    generatePlan: (body) =>
      request('/marketing/plans/generate', { method: 'POST', body: JSON.stringify(body) }),
    updateTask: (planId, taskId, body) =>
      request(`/marketing/plans/${planId}/tasks/${taskId}`, {
        method: 'PATCH',
        body: JSON.stringify(body),
      }),
    regenerateTask: (planId, taskId) =>
      request(`/marketing/plans/${planId}/tasks/${taskId}/regenerate`, { method: 'POST' }),
    createDraft: (body) =>
      request('/marketing/drafts', { method: 'POST', body: JSON.stringify(body) }),
    generateDraft: (body) =>
      request('/marketing/drafts/generate', { method: 'POST', body: JSON.stringify(body) }),
    listPromotions: () => request('/marketing/promotions?limit=50'),
    createPromotion: (body) =>
      request('/marketing/promotions', { method: 'POST', body: JSON.stringify(body) }),
    suggestPromotions: () =>
      request('/marketing/promotions/suggest', { method: 'POST' }),
    updatePromotion: (id, body) =>
      request(`/marketing/promotions/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    approvePromotion: (id) =>
      request(`/marketing/promotions/${id}/approve`, { method: 'PATCH' }),
    deletePromotion: (id) =>
      request(`/marketing/promotions/${id}`, { method: 'DELETE' }),
    listReviews: () => request('/marketing/reviews?limit=50'),
    updateReview: (id, body) =>
      request(`/marketing/reviews/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    generateReviewReply: (id, body) =>
      request(`/marketing/reviews/${id}/generate-reply`, {
        method: 'POST',
        body: JSON.stringify(body),
      }),
  },
  advisor: {
    list: () => request('/advisor/recommendations?limit=20'),
    generate: () => request('/advisor/generate', { method: 'POST' }),
  },
  notifications: {
    list: () => request('/notifications?limit=50'),
    markRead: (id, isRead = true) =>
      request(`/notifications/${id}/read`, {
        method: 'PATCH',
        body: JSON.stringify({ isRead }),
      }),
    markAllRead: () => request('/notifications/read-all', { method: 'PATCH' }),
    resolve: (id) => request(`/notifications/${id}/resolve`, { method: 'PATCH' }),
  },
  admin: {
    overview: () => request('/admin/overview'),
    users: (params = {}) => {
      const qs = new URLSearchParams(
        Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null)
      ).toString();
      return request(`/admin/users${qs ? `?${qs}` : ''}`);
    },
    updateUser: (id, body) =>
      request(`/admin/users/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(body),
      }),
    businesses: (params = {}) => {
      const qs = new URLSearchParams(
        Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null)
      ).toString();
      return request(`/admin/businesses${qs ? `?${qs}` : ''}`);
    },
    audit: () => request('/admin/audit'),
  },
};
