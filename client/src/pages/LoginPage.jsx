import React, { useState } from 'react';
import { Zap, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { FormField, inputClass } from '../components/ui/FormField';
import { useAuth } from '../hooks/useAuth';

export function LoginPage({ onGoRegister, onGoForgot, onDemoMode }) {
  const { loginWithEmail, loginWithGoogle, authError } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    if (!email.trim() || !password) {
      setLocalError('Please enter your email and password.');
      return;
    }
    setSubmitting(true);
    try {
      await loginWithEmail(email.trim(), password, rememberMe);
    } catch (err) {
      setLocalError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setLocalError('');
    setSubmitting(true);
    try {
      await loginWithGoogle();
    } catch (err) {
      setLocalError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const displayError = localError || authError;

  return (
    <div className="min-h-screen bg-[#F6F8FC] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#1D7AFC] text-white flex items-center justify-center">
            <Zap className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <span className="block text-base font-bold text-[#0F172A]">BizBoost AI</span>
            <span className="block text-xs text-[#64748B]">Small Business Growth Hub</span>
          </div>
        </div>

        <div>
          <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">Welcome back</h1>
          <p className="text-sm text-[#64748B] mt-1">
            Sign in to manage your inventory, cash flow, and marketing.
          </p>
        </div>

        {displayError && (
          <div
            role="alert"
            className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-[#DC2626]"
          >
            {displayError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField id="login-email" label="Email Address" required>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="owner@freshmart.lk"
              className={inputClass}
            />
          </FormField>

          <FormField id="login-password" label="Password" required>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className={`${inputClass} pr-10`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-2.5 text-[#64748B] hover:text-[#0F172A]"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </FormField>

          <div className="flex items-center justify-between text-xs">
            <label className="inline-flex items-center gap-2 text-[#475569] cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 accent-[#1D7AFC]"
              />
              <span>Remember me</span>
            </label>
            <button
              type="button"
              onClick={onGoForgot}
              className="font-medium text-[#1D7AFC] hover:underline"
            >
              Forgot password?
            </button>
          </div>

          <Button type="submit" variant="primary" className="w-full" disabled={submitting}>
            {submitting ? 'Signing in...' : 'Sign In'}
            <ArrowRight className="w-4 h-4" />
          </Button>
        </form>

        <div className="relative flex items-center justify-center">
          <div className="border-t border-[#E2E8F0] w-full" />
          <span className="bg-white px-3 text-xs text-[#64748B]">or</span>
          <div className="border-t border-[#E2E8F0] w-full" />
        </div>

        <Button
          variant="outline"
          className="w-full"
          onClick={handleGoogle}
          disabled={submitting}
        >
          Continue with Google
        </Button>

        <div className="space-y-3 text-center pt-1">
          <p className="text-xs text-[#64748B]">
            New to BizBoost AI?{' '}
            <button
              type="button"
              onClick={onGoRegister}
              className="font-semibold text-[#1D7AFC] hover:underline"
            >
              Create an account
            </button>
          </p>
          <Button variant="ghost" size="sm" className="w-full" onClick={onDemoMode}>
            Explore Offline Demo (FreshMart Grocery)
          </Button>
        </div>
      </div>
    </div>
  );
}
