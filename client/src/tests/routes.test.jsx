import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import '@testing-library/jest-dom/vitest';
import App from '../App';
import { AuthContext } from '../context/AuthContext';

if (typeof globalThis.ResizeObserver === 'undefined') {
  globalThis.ResizeObserver = class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}

function renderRoute(path, authOverrides = {}) {
  const value = {
    currentUser: null,
    mongoUser: null,
    mongoBusiness: null,
    loading: false,
    isAuthenticated: false,
    isDemoMode: false,
    demoAccountId: 'demo-freshmart',
    isAdmin: false,
    authError: '',
    setAuthError: vi.fn(),
    loginWithEmail: vi.fn(),
    registerWithEmail: vi.fn(),
    loginWithGoogle: vi.fn(),
    resetPassword: vi.fn(),
    logout: vi.fn(),
    refreshProfile: vi.fn(),
    enterDemoMode: vi.fn(),
    switchDemoAccount: vi.fn(),
    ...authOverrides,
  };

  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthContext.Provider value={value}>
        <App />
      </AuthContext.Provider>
    </MemoryRouter>
  );
}

describe('Application Routing Verification', () => {
  beforeEach(() => {
    cleanup();
  });

  it('renders all public routes without requiring authentication', () => {
    renderRoute('/');
    expect(screen.getByText(/grow your business smarter with ai/i)).toBeInTheDocument();
    cleanup();

    renderRoute('/login');
    expect(screen.getByRole('button', { name: /^sign in$/i })).toBeInTheDocument();
    cleanup();

    renderRoute('/register');
    expect(screen.getByRole('button', { name: /create account/i })).toBeInTheDocument();
    cleanup();

    renderRoute('/forgot-password');
    expect(screen.getByRole('button', { name: /send reset link/i })).toBeInTheDocument();
    cleanup();

    renderRoute('/privacy-policy');
    expect(screen.getByRole('heading', { name: /privacy policy/i })).toBeInTheDocument();
    cleanup();

    renderRoute('/terms');
    expect(screen.getByRole('heading', { name: /terms and conditions/i })).toBeInTheDocument();
  });

  it('redirects unauthenticated protected routes to /login', () => {
    renderRoute('/dashboard');
    expect(screen.getByRole('button', { name: /^sign in$/i })).toBeInTheDocument();
    cleanup();

    renderRoute('/admin');
    expect(screen.getByRole('button', { name: /^sign in$/i })).toBeInTheDocument();
  });

  it('renders all protected application routes in demo mode and 404 fallback', () => {
    const protectedPaths = [
      ['/dashboard', /here's what's happening with your business today/i],
      ['/marketing', /weekly marketing plan/i],
      ['/marketing/content', /content generator/i],
      ['/marketing/promotions', /promotions/i],
      ['/marketing/reviews', /review replies/i],
      ['/inventory', /all products/i],
      ['/inventory/add', /add new product/i],
      ['/inventory/alerts', /stock alerts/i],
      ['/inventory/history', /stock history/i],
      ['/finance', /finance overview/i],
      ['/finance/income', /income/i],
      ['/finance/expenses', /expenses/i],
      ['/finance/transactions', /transactions/i],
      ['/finance/reports', /reports/i],
      ['/advisor', /ai business advisor/i],
      ['/notifications', /notifications/i],
      ['/settings', /business profile/i],
    ];

    for (const [path, matcher] of protectedPaths) {
      renderRoute(path, { isDemoMode: true });
      expect(screen.getAllByText(matcher).length).toBeGreaterThan(0);
      cleanup();
    }

    renderRoute('/admin', {
      isDemoMode: true,
      demoAccountId: 'demo-admin',
      isAdmin: true,
    });
    expect(screen.getByText(/system & tenant operations console/i)).toBeInTheDocument();
    expect(screen.queryByText(/ai business advisor/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/select business/i)).not.toBeInTheDocument();
    cleanup();

    renderRoute('/non-existent-route');
    expect(screen.getByText(/page not found/i)).toBeInTheDocument();
  });
});
