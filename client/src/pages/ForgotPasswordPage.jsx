import React, { useState } from 'react';
import { Zap, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { FormField, inputClass } from '../components/ui/FormField';
import { useAuth } from '../hooks/useAuth';

export function ForgotPasswordPage({ onGoLogin }) {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }
    setSubmitting(true);
    try {
      await resetPassword(email.trim());
      setSubmitted(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F8FC] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#1D7AFC] text-white flex items-center justify-center">
            <Zap className="w-5 h-5" aria-hidden="true" />
          </div>
          <span className="text-base font-bold text-[#0F172A]">BizBoost AI</span>
        </div>

        <div>
          <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">Reset password</h1>
          <p className="text-sm text-[#64748B] mt-1">
            Enter your email address and we will send password reset instructions.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-[#DC2626]"
          >
            {error}
          </div>
        )}

        {submitted ? (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#16A34A]">
              <CheckCircle2 className="w-4 h-4" />
              <span>Check your inbox</span>
            </div>
            <p className="text-xs text-[#0F172A]">
              If an account exists for <strong>{email}</strong>, a password reset link has been
              sent.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <FormField id="fp-email" label="Email Address" required>
              <input
                id="fp-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="owner@freshmart.lk"
                className={inputClass}
              />
            </FormField>

            <Button type="submit" variant="primary" className="w-full" disabled={submitting}>
              {submitting ? 'Sending...' : 'Send Reset Link'}
            </Button>
          </form>
        )}

        <Button variant="ghost" size="sm" className="w-full" onClick={onGoLogin}>
          <ArrowLeft className="w-4 h-4" />
          Back to Sign In
        </Button>
      </div>
    </div>
  );
}
