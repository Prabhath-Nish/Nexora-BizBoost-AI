import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import '@testing-library/jest-dom/vitest';
import { AuthContext } from '../context/AuthContext';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { ForgotPasswordPage } from '../pages/ForgotPasswordPage';
import { AdminDashboardPage } from '../pages/AdminDashboardPage';
import { ProtectedRoute } from '../components/ProtectedRoute';
import * as authService from '../services/authService';
import { api } from '../api/client';

function renderWithAuth(ui, authValue = {}) {
  const defaultVal = {
    currentUser: null,
    mongoUser: null,
    mongoBusiness: null,
    loading: false,
    isAuthenticated: false,
    isDemoMode: false,
    authError: '',
    loginWithEmail: vi.fn(),
    registerWithEmail: vi.fn(),
    loginWithGoogle: vi.fn(),
    resetPassword: vi.fn(),
    logout: vi.fn(),
    enterDemoMode: vi.fn(),
    ...authValue,
  };
  return {
    ...render(<AuthContext.Provider value={defaultVal}>{ui}</AuthContext.Provider>),
    authVal: defaultVal,
  };
}

describe('Frontend Firebase Authentication', () => {
  beforeEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('submits email/password login and triggers Google login', async () => {
    const loginWithEmail = vi.fn().mockResolvedValue({ uid: 'u1' });
    const loginWithGoogle = vi.fn().mockResolvedValue({ redirected: false });

    renderWithAuth(
      <LoginPage onGoRegister={vi.fn()} onGoForgot={vi.fn()} onDemoMode={vi.fn()} />,
      { loginWithEmail, loginWithGoogle }
    );

    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: 'owner@freshmart.lk' },
    });
    fireEvent.change(screen.getByLabelText(/^password/i), {
      target: { value: 'Password123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: /^sign in$/i }));

    await waitFor(() => {
      expect(loginWithEmail).toHaveBeenCalledWith('owner@freshmart.lk', 'Password123!', true);
    });

    fireEvent.click(screen.getByRole('button', { name: /continue with google/i }));
    await waitFor(() => {
      expect(loginWithGoogle).toHaveBeenCalledTimes(1);
    });
  });

  it('validates registration password match and terms acceptance', async () => {
    const registerWithEmail = vi.fn();
    renderWithAuth(<RegisterPage onGoLogin={vi.fn()} onDemoMode={vi.fn()} />, {
      registerWithEmail,
    });

    fireEvent.change(screen.getByLabelText(/full name/i), {
      target: { value: 'Kavinda Perera' },
    });
    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: 'owner@freshmart.lk' },
    });
    fireEvent.change(screen.getByLabelText(/^password/i), {
      target: { value: 'Password123!' },
    });
    fireEvent.change(screen.getByLabelText(/confirm password/i), {
      target: { value: 'Mismatch123!' },
    });

    fireEvent.click(screen.getByRole('button', { name: /create account/i }));
    expect(await screen.findByText(/passwords do not match/i)).toBeInTheDocument();
    expect(registerWithEmail).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText(/confirm password/i), {
      target: { value: 'Password123!' },
    });
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByRole('button', { name: /create account/i }));

    await waitFor(() => {
      expect(registerWithEmail).toHaveBeenCalledWith({
        name: 'Kavinda Perera',
        email: 'owner@freshmart.lk',
        password: 'Password123!',
      });
    });
  });

  it('handles forgot password reset neutrally without leaking account existence', async () => {
    const resetPassword = vi.fn().mockResolvedValue(undefined);
    renderWithAuth(<ForgotPasswordPage onGoLogin={vi.fn()} />, { resetPassword });

    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: 'unknown@freshmart.lk' },
    });
    fireEvent.click(screen.getByRole('button', { name: /send reset link/i }));

    await waitFor(() => {
      expect(resetPassword).toHaveBeenCalledWith('unknown@freshmart.lk');
      expect(screen.getByText(/check your inbox/i)).toBeInTheDocument();
    });
  });

  it('enforces ProtectedRoute loading, unauthenticated redirect to /login, and authenticated access', () => {
    const { rerender } = render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <AuthContext.Provider value={{ loading: true, isAuthenticated: false, isDemoMode: false }}>
          <Routes>
            <Route path="/login" element={<div>Login Screen</div>} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <div>Dashboard</div>
                </ProtectedRoute>
              }
            />
          </Routes>
        </AuthContext.Provider>
      </MemoryRouter>
    );
    expect(screen.getByText(/checking authentication/i)).toBeInTheDocument();

    rerender(
      <MemoryRouter initialEntries={['/dashboard']}>
        <AuthContext.Provider value={{ loading: false, isAuthenticated: false, isDemoMode: false }}>
          <Routes>
            <Route path="/login" element={<div>Login Screen</div>} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <div>Dashboard</div>
                </ProtectedRoute>
              }
            />
          </Routes>
        </AuthContext.Provider>
      </MemoryRouter>
    );
    expect(screen.getByText('Login Screen')).toBeInTheDocument();

    cleanup();
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <AuthContext.Provider value={{ loading: false, isAuthenticated: true, isDemoMode: false }}>
          <Routes>
            <Route path="/login" element={<div>Login Screen</div>} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <div>Dashboard</div>
                </ProtectedRoute>
              }
            />
          </Routes>
        </AuthContext.Provider>
      </MemoryRouter>
    );
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
  });

  it('attaches Firebase ID token to API requests and retries once on 401', async () => {
    vi.spyOn(authService, 'getFreshIdToken')
      .mockResolvedValueOnce('stale-token')
      .mockResolvedValueOnce('fresh-token');

    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce({
        status: 401,
        ok: false,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => ({ success: false, error: { code: 'TOKEN_EXPIRED' } }),
      })
      .mockResolvedValueOnce({
        status: 200,
        ok: true,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => ({ success: true, data: { user: { name: 'Kavinda' } } }),
      });

    const data = await api.auth.me();
    expect(data.user.name).toBe('Kavinda');
    expect(fetchSpy).toHaveBeenCalledTimes(2);
    expect(fetchSpy.mock.calls[0][1].headers.Authorization).toBe('Bearer stale-token');
    expect(fetchSpy.mock.calls[1][1].headers.Authorization).toBe('Bearer fresh-token');
  });

  it('triggers primary demo customer and admin demo account selection on LoginPage', () => {
    const onDemoMode = vi.fn();
    renderWithAuth(
      <LoginPage onGoRegister={vi.fn()} onGoForgot={vi.fn()} onDemoMode={onDemoMode} />
    );

    fireEvent.click(screen.getByRole('button', { name: /demo customer: freshmart grocery/i }));
    expect(onDemoMode).toHaveBeenCalledWith('demo-freshmart');

    fireEvent.click(screen.getByRole('button', { name: /bakery demo/i }));
    expect(onDemoMode).toHaveBeenCalledWith('demo-bakery');

    fireEvent.click(screen.getByRole('button', { name: /admin demo/i }));
    expect(onDemoMode).toHaveBeenCalledWith('demo-admin');
  });

  it('renders AdminDashboardPage monitoring overview, users, businesses, and activity feed in demo mode', () => {
    const onSelectDemoAccount = vi.fn();
    const onShowToast = vi.fn();

    render(
      <AdminDashboardPage
        isDemoMode
        isAuthenticated={false}
        onSelectDemoAccount={onSelectDemoAccount}
        onShowToast={onShowToast}
      />
    );

    expect(screen.getByText(/system & tenant operations console/i)).toBeInTheDocument();
    expect(screen.getByText('Registered Users')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^users$/i }));
    expect(screen.getByText('owner@freshmart.lk')).toBeInTheDocument();
    expect(screen.getByText('nethmi@ceylonroast.lk')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^businesses$/i }));
    expect(screen.getByText('FreshMart Grocery')).toBeInTheDocument();
    expect(screen.getByText('Serendib Style Boutique')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^activity feed$/i }));
    expect(screen.getByText(/recent stock movements/i)).toBeInTheDocument();
  });
});
