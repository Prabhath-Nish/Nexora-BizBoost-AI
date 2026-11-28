import React, { useState } from 'react';
import { Zap, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { FormField, inputClass } from '../components/ui/FormField';
import { useAuth } from '../hooks/useAuth';

export function RegisterPage({ onGoLogin, onDemoMode, onSuccess }) {
  const { registerWithEmail, loginWithGoogle, authError } = useAuth();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    acceptTerms: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');

    if (!form.name.trim()) {
      setLocalError('Full name is required.');
      return;
    }
    if (form.password.length < 8) {
      setLocalError('Password must be at least 8 characters.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setLocalError('Passwords do not match.');
      return;
    }
    if (!form.acceptTerms) {
      setLocalError('Please accept the Terms and Conditions to continue.');
      return;
    }

    setSubmitting(true);
    try {
      await registerWithEmail({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      onSuccess?.();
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
      const res = await loginWithGoogle();
      if (!res?.redirected) onSuccess?.();
    } catch (err) {
      setLocalError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const displayError = localError || authError;

  return (
    <div className="min-h-screen bg-[#F6F8FC] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 shadow-sm space-y-5">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#1D7AFC] text-white flex items-center justify-center">
            <Zap className="w-5 h-5" aria-hidden="true" />
          </div>
          <span className="text-base font-bold text-[#0F172A]">BizBoost AI</span>
        </div>

        <div>
          <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">Create account</h1>
          <p className="text-sm text-[#64748B] mt-1">
            Start managing your business in minutes.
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

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <FormField id="reg-name" label="Full Name" required>
            <input
              id="reg-name"
              type="text"
              required
              autoComplete="name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g., Kavinda Perera"
              className={inputClass}
            />
          </FormField>

          <FormField id="reg-email" label="Email Address" required>
            <input
              id="reg-email"
              type="email"
              required
              autoComplete="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="owner@freshmart.lk"
              className={inputClass}
            />
          </FormField>

          <FormField id="reg-password" label="Password" required>
            <div className="relative">
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                autoComplete="new-password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Minimum 8 characters"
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

          <FormField id="reg-confirm" label="Confirm Password" required>
            <input
              id="reg-confirm"
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete="new-password"
              value={form.confirmPassword}
              onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
              placeholder="Re-enter your password"
              className={inputClass}
            />
          </FormField>

          <label className="flex items-start gap-2 text-xs text-[#475569] cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={form.acceptTerms}
              onChange={(e) => setForm({ ...form, acceptTerms: e.target.checked })}
              className="w-4 h-4 mt-0.5 accent-[#1D7AFC]"
            />
            <span>I agree to the Terms of Service and Privacy Policy.</span>
          </label>

          <Button type="submit" variant="primary" className="w-full" disabled={submitting}>
            {submitting ? 'Creating account...' : 'Create Account'}
            <ArrowRight className="w-4 h-4" />
          </Button>
        </form>

        <Button
          variant="outline"
          className="w-full"
          onClick={handleGoogle}
          disabled={submitting}
        >
          Sign up with Google
        </Button>

        <div className="space-y-2.5 text-center">
          <p className="text-xs text-[#64748B]">
            Already have an account?{' '}
            <button
              type="button"
              onClick={onGoLogin}
              className="font-semibold text-[#1D7AFC] hover:underline"
            >
              Sign in
            </button>
          </p>
          <div className="pt-2 border-t border-[#E2E8F0] space-y-1.5">
            <Button
              variant="ghost"
              size="sm"
              className="w-full"
              onClick={() => onDemoMode('demo-freshmart')}
            >
              Demo Customer: FreshMart Grocery
            </Button>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => onDemoMode('demo-bakery')}
                className="px-2 py-1 text-[11px] font-medium rounded-lg border border-[#E2E8F0] bg-[#F6F8FC] text-[#334155] hover:border-[#1D7AFC] hover:text-[#1D7AFC]"
              >
                Bakery Demo
              </button>
              <button
                type="button"
                onClick={() => onDemoMode('demo-clothing')}
                className="px-2 py-1 text-[11px] font-medium rounded-lg border border-[#E2E8F0] bg-[#F6F8FC] text-[#334155] hover:border-[#1D7AFC] hover:text-[#1D7AFC]"
              >
                Boutique Demo
              </button>
              <button
                type="button"
                onClick={() => onDemoMode('demo-admin')}
                className="px-2 py-1 text-[11px] font-semibold rounded-lg border border-[#CBD5E1] bg-[#EFF6FF] text-[#1D7AFC] hover:bg-[#DBEAFE]"
              >
                Admin Demo
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
