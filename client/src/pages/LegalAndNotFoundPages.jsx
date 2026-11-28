import React from 'react';
import { Link } from 'react-router-dom';
import { Zap, ArrowLeft } from 'lucide-react';
import { Button } from '../components/ui/Button';

function LegalShell({ title, updated, children }) {
  return (
    <div className="min-h-screen bg-[#F6F8FC] text-[#0F172A]">
      <header className="bg-white border-b border-[#E2E8F0]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-bold text-[#0F172A]">
            <div className="w-8 h-8 rounded-xl bg-[#1D7AFC] text-white flex items-center justify-center">
              <Zap className="w-4 h-4" />
            </div>
            <span>BizBoost AI</span>
          </Link>
          <Link to="/">
            <Button variant="outline" size="sm">
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Home
            </Button>
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        <article className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 shadow-xs space-y-5">
          <div>
            <h1 className="text-2xl font-bold text-[#0F172A]">{title}</h1>
            <p className="text-xs text-[#64748B] mt-1">Last updated: {updated}</p>
          </div>
          <div className="space-y-4 text-sm text-[#475569] leading-relaxed">{children}</div>
        </article>
      </main>
    </div>
  );
}

export function PrivacyPolicyPage() {
  return (
    <LegalShell title="Privacy Policy" updated="November 28, 2026">
      <p>
        BizBoost AI collects only the account and business operational information you provide
        (such as your name, email address, business profile, products, stock movements, and
        financial entries) to deliver the platform&apos;s features.
      </p>
      <h2 className="text-base font-semibold text-[#0F172A]">Authentication &amp; Data Isolation</h2>
      <p>
        Authentication is handled via Firebase Authentication. Your business records are stored
        in MongoDB Atlas and isolated to your authenticated business account.
      </p>
      <h2 className="text-base font-semibold text-[#0F172A]">AI Processing</h2>
      <p>
        When you request AI-generated marketing drafts or business recommendations, only relevant
        business context is sent to the server-side AI service. You review and approve all drafts
        before publishing.
      </p>
    </LegalShell>
  );
}

export function TermsPage() {
  return (
    <LegalShell title="Terms and Conditions" updated="November 28, 2026">
      <p>
        BizBoost AI provides lightweight operational tracking for inventory, cash flow, and
        marketing planning. It is not a certified accounting, tax, or legal advisory service.
      </p>
      <h2 className="text-base font-semibold text-[#0F172A]">Owner Responsibility</h2>
      <p>
        Business owners are responsible for verifying AI-generated marketing copy, prices, and
        inventory counts before acting on them or sharing them externally.
      </p>
    </LegalShell>
  );
}

export function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[#F6F8FC] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white border border-[#E2E8F0] rounded-2xl p-8 text-center shadow-xs space-y-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#1D7AFC]">404</p>
        <h1 className="text-2xl font-bold text-[#0F172A]">Page not found</h1>
        <p className="text-sm text-[#64748B]">
          The page you are looking for does not exist or has been moved.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link to="/">
            <Button variant="outline">Back to Home</Button>
          </Link>
          <Link to="/dashboard">
            <Button variant="primary">Go to Dashboard</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
