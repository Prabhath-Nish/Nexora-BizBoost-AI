import React, { useState } from 'react';
import { Zap, ArrowRight } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { FormField, inputClass } from '../components/ui/FormField';

export function AuthPage({ onAuthSuccess, onDemoMode, error, loading }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    onAuthSuccess(mode, form);
  };

  return (
    <div className="min-h-screen bg-[#F6F8FC] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#1D7AFC] text-white flex items-center justify-center">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-[#0F172A]">BizBoost AI</h1>
            <p className="text-xs text-[#64748B]">
              {mode === 'login' ? 'Sign in to your business' : 'Create your business account'}
            </p>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-[#DC2626]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <FormField id="auth-name" label="Your Name" required>
              <input
                id="auth-name"
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g., Kavinda Perera"
                className={inputClass}
              />
            </FormField>
          )}
          <FormField id="auth-email" label="Email" required>
            <input
              id="auth-email"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="owner@freshmart.lk"
              className={inputClass}
            />
          </FormField>
          <FormField id="auth-password" label="Password" required>
            <input
              id="auth-password"
              type="password"
              required
              minLength={8}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Minimum 8 characters"
              className={inputClass}
            />
          </FormField>

          <Button type="submit" variant="primary" className="w-full" disabled={loading}>
            {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
            <ArrowRight className="w-4 h-4" />
          </Button>
        </form>

        <div className="pt-4 border-t border-[#E2E8F0] space-y-3 text-center">
          <button
            type="button"
            onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
            className="text-xs font-medium text-[#1D7AFC] hover:underline"
          >
            {mode === 'login'
              ? "Don't have an account? Create one"
              : 'Already have an account? Sign in'}
          </button>

          <div>
            <Button variant="outline" size="sm" className="w-full" onClick={onDemoMode}>
              Explore Offline Demo (FreshMart Grocery)
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function BusinessOnboardingPage({ onCreateBusiness, onSignOut, loading, error }) {
  const [form, setForm] = useState({
    businessName: '',
    businessType: 'Grocery Store',
    location: '',
    preferredLanguage: 'English',
    currency: 'LKR',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onCreateBusiness(form);
  };

  return (
    <div className="min-h-screen bg-[#F6F8FC] flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 shadow-sm space-y-5">
        <div>
          <h1 className="text-xl font-bold text-[#0F172A]">Set Up Your Business</h1>
          <p className="text-xs text-[#64748B] mt-1">
            Tell us a few details to personalize your dashboard and marketing plans.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-[#DC2626]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField id="ob-name" label="Business Name" required>
            <input
              id="ob-name"
              type="text"
              required
              value={form.businessName}
              onChange={(e) => setForm({ ...form, businessName: e.target.value })}
              placeholder="e.g., FreshMart Grocery"
              className={inputClass}
            />
          </FormField>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField id="ob-type" label="Business Type" required>
              <input
                id="ob-type"
                type="text"
                required
                value={form.businessType}
                onChange={(e) => setForm({ ...form, businessType: e.target.value })}
                className={inputClass}
              />
            </FormField>
            <FormField id="ob-loc" label="Location" required>
              <input
                id="ob-loc"
                type="text"
                required
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="e.g., Deraniyagala, Sri Lanka"
                className={inputClass}
              />
            </FormField>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FormField id="ob-lang" label="Preferred Language">
              <select
                id="ob-lang"
                value={form.preferredLanguage}
                onChange={(e) => setForm({ ...form, preferredLanguage: e.target.value })}
                className={inputClass}
              >
                <option value="English">English</option>
                <option value="Sinhala">Sinhala</option>
                <option value="Tamil">Tamil</option>
              </select>
            </FormField>
            <FormField id="ob-curr" label="Currency">
              <select
                id="ob-curr"
                value={form.currency}
                onChange={(e) => setForm({ ...form, currency: e.target.value })}
                className={inputClass}
              >
                <option value="LKR">LKR</option>
                <option value="USD">USD</option>
              </select>
            </FormField>
          </div>

          <Button type="submit" variant="primary" className="w-full" disabled={loading}>
            {loading ? 'Saving...' : 'Launch Dashboard'}
          </Button>
          {onSignOut && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="w-full"
              onClick={onSignOut}
            >
              Sign Out &amp; Return to Login
            </Button>
          )}
        </form>
      </div>
    </div>
  );
}

