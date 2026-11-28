import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Zap,
  Sparkles,
  Package,
  Wallet,
  BrainCircuit,
  Bell,
  BarChart3,
  Clock,
  CheckCircle2,
  TrendingUp,
  ShieldCheck,
  Store,
  Utensils,
  Shirt,
  Scissors,
  ShoppingBag,
  ArrowRight,
  Menu,
  X,
  AlertCircle,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useAuth } from '../hooks/useAuth';

export function LandingPage() {
  const { isAuthenticated, mongoBusiness, isAdmin } = useAuth();
  const hasReadyDashboard = Boolean(isAuthenticated && (mongoBusiness || isAdmin));
  const dashboardPath = isAdmin && !mongoBusiness ? '/admin' : '/dashboard';
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { href: '#home', label: 'Home' },
    { href: '#features', label: 'Features' },
    { href: '#how-it-works', label: 'How It Works' },
    { href: '#benefits', label: 'Benefits' },
    { href: '#about', label: 'About' },
    { href: '#contact', label: 'Contact' },
  ];

  return (
    <div id="home" className="min-h-screen bg-white text-[#0F172A]">
      {/* A. Sticky Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-[#E2E8F0]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 rounded-xl bg-[#1D7AFC] text-white flex items-center justify-center shadow-xs">
              <Zap className="w-4 h-4" aria-hidden="true" />
            </div>
            <span className="text-base font-bold tracking-tight text-[#0F172A]">
              BizBoost AI
            </span>
          </Link>

          <nav aria-label="Landing navigation" className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#64748B]">
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="hover:text-[#0F172A] transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            {hasReadyDashboard ? (
              <Link to={dashboardPath}>
                <Button variant="primary" size="sm">
                  Dashboard
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="outline" size="sm">
                    Login
                  </Button>
                </Link>
                <Link to="/register">
                  <Button variant="primary" size="sm">
                    Get Started
                  </Button>
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((o) => !o)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            className="lg:hidden p-2 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC]"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#E2E8F0] bg-white px-4 py-4 space-y-3">
            <div className="flex flex-col space-y-2">
              {navLinks.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-1.5 text-sm font-medium text-[#475569] hover:text-[#0F172A]"
                >
                  {item.label}
                </a>
              ))}
            </div>
            <div className="pt-2 border-t border-[#E2E8F0] flex gap-2">
              {hasReadyDashboard ? (
                <Link to="/dashboard" className="w-full" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="primary" className="w-full">
                    Open Dashboard
                  </Button>
                </Link>
              ) : (
                <>
                  <Link to="/login" className="flex-1" onClick={() => setMobileMenuOpen(false)}>
                    <Button variant="outline" className="w-full">
                      Login
                    </Button>
                  </Link>
                  <Link to="/register" className="flex-1" onClick={() => setMobileMenuOpen(false)}>
                    <Button variant="primary" className="w-full">
                      Get Started
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* B. Hero Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-16 lg:pt-14 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F6F8FC] border border-[#E2E8F0] text-xs font-medium text-[#475569]">
              <span className="px-2 py-0.5 rounded-full bg-[#0F172A] text-white text-[10px] font-semibold">
                Grow Smarter. Manage Better.
              </span>
              <span>Built for Sri Lankan small businesses (LKR)</span>
            </div>

            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-[#0F172A] leading-[1.12]">
              Grow Your Business Smarter with AI
            </h1>

            <p className="text-base text-[#64748B] leading-relaxed max-w-xl">
              Manage your inventory, finances and marketing in one intelligent platform. Make
              better decisions and grow your business with AI-powered insights.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link to={hasReadyDashboard ? dashboardPath : '/register'}>
                <Button variant="primary" size="lg">
                  {hasReadyDashboard ? 'Go to Dashboard' : 'Get Started Free'}
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <a href="#features">
                <Button variant="outline" size="lg">
                  Explore Features
                </Button>
              </a>
            </div>
          </div>

          {/* Sky-Blue Framed Dashboard Preview */}
          <div className="lg:col-span-6">
            <div className="relative rounded-3xl p-5 sm:p-7 bg-gradient-to-br from-[#60A5FA] via-[#38BDF8] to-[#1D7AFC] shadow-xl overflow-hidden">
              <div className="relative bg-white rounded-2xl shadow-2xl border border-white/60 p-4 sm:p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-[#0F172A]">FreshMart Grocery</p>
                    <p className="text-[11px] text-[#64748B]">Deraniyagala, Sri Lanka • LKR</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#EFF6FF] text-[#1D7AFC] text-[11px] font-semibold">
                    Dashboard Preview
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl bg-[#F6F8FC] border border-[#E2E8F0]">
                    <p className="text-[11px] text-[#64748B]">Recorded Income</p>
                    <p className="text-lg font-bold text-[#0F172A] tabular-nums mt-0.5">
                      LKR 485,000
                    </p>
                    <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-emerald-50 text-[#16A34A] text-[10px] font-semibold">
                      Net: LKR 198,500
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F6F8FC] border border-[#E2E8F0]">
                    <p className="text-[11px] text-[#64748B]">Low Stock Alerts</p>
                    <p className="text-lg font-bold text-[#0F172A] tabular-nums mt-0.5">
                      2 Products
                    </p>
                    <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-amber-50 text-[#D97706] text-[10px] font-semibold">
                      Reorder ready
                    </span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#F6F8FC] border border-[#E2E8F0]">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-[#0F172A]">Monthly Overview</span>
                    <span className="px-2 py-0.5 rounded-md bg-[#0F172A] text-white text-[10px] font-semibold">
                      LKR 485k
                    </span>
                  </div>
                  <div className="flex items-end gap-2 h-20 pt-2">
                    {[42, 55, 48, 65, 76, 92, 68].map((h, i) => (
                      <div key={i} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                        <div
                          className={`w-full rounded-t-md ${
                            i === 5
                              ? 'bg-[#0F172A]'
                              : i >= 3
                              ? 'bg-[#60A5FA]'
                              : 'bg-[#DBEAFE]'
                          }`}
                          style={{ height: `${h}%` }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* C. Problem and Solution Section */}
      <section id="about" className="bg-[#F6F8FC] border-y border-[#E2E8F0] py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-white border border-[#E2E8F0] text-xs font-semibold text-[#1D7AFC]">
              Problem &amp; Solution
            </span>
            <h2 className="text-3xl font-bold tracking-tight text-[#0F172A]">
              Built to Replace Scattered Notebooks &amp; Guesswork
            </h2>
            <p className="text-sm text-[#64748B]">
              Small business owners juggle stock, cash, and marketing alone. BizBoost AI brings
              everything into one clear daily workflow.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                problem: 'Difficulty managing inventory',
                solution: 'Track active stock, record IN/OUT movements, and catch low stock before running out.',
              },
              {
                problem: 'Lack of financial visibility',
                solution: 'Log income, expenses, and partial payments in LKR to see your real net recorded amount.',
              },
              {
                problem: 'Time-consuming marketing activities',
                solution: 'Generate Mon–Fri marketing plans, captions, and review replies in English, Sinhala, or Tamil.',
              },
              {
                problem: 'Difficulty making business decisions',
                solution: 'Receive prioritized AI recommendations grounded in your actual shop data.',
              },
            ].map((item) => (
              <div
                key={item.problem}
                className="bg-white border border-[#E2E8F0] rounded-2xl p-6 shadow-xs space-y-2.5"
              >
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#DC2626]">
                  <AlertCircle className="w-4 h-4" />
                  <span>Challenge: {item.problem}</span>
                </div>
                <p className="text-sm font-medium text-[#0F172A] leading-relaxed">
                  {item.solution}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* D. Features Section */}
      <section id="features" className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EFF6FF] text-xs font-semibold text-[#1D7AFC]">
              <Sparkles className="w-3.5 h-3.5" />
              Features
            </span>
            <h2 className="text-3xl font-bold tracking-tight text-[#0F172A]">
              One Platform for Everyday Business Operations
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: Sparkles,
                title: 'AI Marketing Assistant',
                points: ['Weekly Mon–Fri plans', 'Social media captions', 'Promotions & review replies'],
              },
              {
                icon: Package,
                title: 'Smart Inventory Management',
                points: ['Product & SKU catalog', 'Low-stock & out-of-stock alerts', 'Reorder suggestions & history'],
              },
              {
                icon: Wallet,
                title: 'Financial Management',
                points: ['Income & expense records', 'Partial payment tracking', 'Summaries & CSV reports'],
              },
              {
                icon: BrainCircuit,
                title: 'AI Business Advisor',
                points: ['Data-backed recommendations', 'Inventory & marketing tips', 'Expense & cash-flow insights'],
              },
              {
                icon: Bell,
                title: 'Smart Notifications',
                points: ['Low & out-of-stock alerts', 'Marketing task reminders', 'Unpaid payment reminders'],
              },
              {
                icon: BarChart3,
                title: 'Business Analytics',
                points: ['Daily, weekly & monthly trends', 'Category breakdowns', 'Marketing completion stats'],
              },
            ].map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="bg-white border border-[#E2E8F0] rounded-2xl p-6 shadow-xs space-y-3"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#1D7AFC] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-semibold text-[#0F172A]">{f.title}</h3>
                  <ul className="space-y-1.5 text-xs text-[#64748B]">
                    {f.points.map((pt) => (
                      <li key={pt} className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A] shrink-0" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* E. How It Works */}
      <section id="how-it-works" className="bg-[#F6F8FC] border-y border-[#E2E8F0] py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-xl mx-auto space-y-3 mb-12">
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-white border border-[#E2E8F0] text-xs font-semibold text-[#1D7AFC]">
              How It Works
            </span>
            <h2 className="text-3xl font-bold tracking-tight text-[#0F172A]">
              Up and Running in Four Simple Steps
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { step: '01', title: 'Create your account', desc: 'Sign up with email or Google in seconds.' },
              { step: '02', title: 'Set up your business profile', desc: 'Add your shop name, location, and language.' },
              { step: '03', title: 'Manage business activities', desc: 'Log products, stock movements, and cash flow.' },
              { step: '04', title: 'Receive AI insights', desc: 'Get weekly marketing plans and next-step advice.' },
            ].map((s) => (
              <div
                key={s.step}
                className="bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-xs space-y-2"
              >
                <span className="text-xs font-bold text-[#1D7AFC]">{s.step}</span>
                <h3 className="text-sm font-semibold text-[#0F172A]">{s.title}</h3>
                <p className="text-xs text-[#64748B] leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* F. Benefits & G. Target Audience */}
      <section id="benefits" className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-16">
          <div>
            <div className="text-center max-w-xl mx-auto space-y-3 mb-10">
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#EFF6FF] text-xs font-semibold text-[#1D7AFC]">
                Benefits
              </span>
              <h2 className="text-3xl font-bold tracking-tight text-[#0F172A]">
                Designed for Busy Business Owners
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[
                { icon: Clock, title: 'Save Time', desc: 'Draft weekly promotions and replies in minutes.' },
                { icon: ShieldCheck, title: 'Improve Organization', desc: 'Keep products, stock history, and payments in one place.' },
                { icon: TrendingUp, title: 'Data-Driven Decisions', desc: 'Base restocks and offers on real recorded numbers.' },
                { icon: Package, title: 'Reduce Stock Problems', desc: 'Spot low-stock items before customer orders are lost.' },
                { icon: Sparkles, title: 'Marketing Productivity', desc: 'Stay consistent with 5-day structured checklists.' },
                { icon: Wallet, title: 'Financial Clarity', desc: 'Separate recorded income, cash received, and unpaid dues.' },
              ].map((b) => {
                const Icon = b.icon;
                return (
                  <div
                    key={b.title}
                    className="p-5 rounded-2xl bg-[#F6F8FC] border border-[#E2E8F0] space-y-2"
                  >
                    <Icon className="w-5 h-5 text-[#1D7AFC]" />
                    <h3 className="text-sm font-semibold text-[#0F172A]">{b.title}</h3>
                    <p className="text-xs text-[#64748B]">{b.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <div className="text-center max-w-xl mx-auto space-y-2 mb-8">
              <h2 className="text-2xl font-bold tracking-tight text-[#0F172A]">
                Who Can Use BizBoost AI
              </h2>
              <p className="text-xs text-[#64748B]">
                Built for owner-operated small businesses managing stock, cash, and local marketing.
              </p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {[
                { icon: Store, label: 'Grocery Stores' },
                { icon: ShoppingBag, label: 'Retail Shops' },
                { icon: Utensils, label: 'Restaurants & Cafés' },
                { icon: Shirt, label: 'Clothing Stores' },
                { icon: Scissors, label: 'Salons & Services' },
              ].map((aud) => {
                const Icon = aud.icon;
                return (
                  <div
                    key={aud.label}
                    className="p-4 rounded-2xl bg-white border border-[#E2E8F0] text-center space-y-2 shadow-2xs"
                  >
                    <div className="w-9 h-9 mx-auto rounded-xl bg-[#EFF6FF] text-[#1D7AFC] flex items-center justify-center">
                      <Icon className="w-4 h-4" />
                    </div>
                    <p className="text-xs font-semibold text-[#0F172A]">{aud.label}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* H. Final Call To Action */}
      <section className="bg-[#F6F8FC] border-t border-[#E2E8F0] py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-5">
          <h2 className="text-3xl font-bold tracking-tight text-[#0F172A]">
            Ready to Grow Your Business Smarter?
          </h2>
          <p className="text-sm text-[#64748B] max-w-xl mx-auto">
            Start managing your business with intelligent tools designed for small business owners.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-1">
            <Link to={hasReadyDashboard ? dashboardPath : '/register'}>
              <Button variant="primary" size="lg">
                {hasReadyDashboard ? 'Open Dashboard' : 'Create Free Account'}
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            {!hasReadyDashboard && (
              <Link to="/login">
                <Button variant="outline" size="lg">
                  Login
                </Button>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* I. Complete Footer */}
      <footer id="contact" className="bg-white border-t border-[#E2E8F0] py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-8 border-b border-[#E2E8F0]">
            <div className="space-y-3">
              <div className="flex items-center gap-2 font-bold text-[#0F172A]">
                <div className="w-8 h-8 rounded-xl bg-[#1D7AFC] text-white flex items-center justify-center">
                  <Zap className="w-4 h-4" />
                </div>
                <span>BizBoost AI</span>
              </div>
              <p className="text-xs text-[#64748B] leading-relaxed">
                Grow Smarter. Manage Better. All-in-one inventory, finance, and AI marketing hub
                for small businesses.
              </p>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0F172A] mb-3">
                Navigation
              </h3>
              <ul className="space-y-2 text-xs text-[#64748B]">
                <li><a href="#home" className="hover:text-[#0F172A]">Home</a></li>
                <li><a href="#features" className="hover:text-[#0F172A]">Features</a></li>
                <li><a href="#how-it-works" className="hover:text-[#0F172A]">How It Works</a></li>
                <li><a href="#about" className="hover:text-[#0F172A]">About</a></li>
                <li><a href="#contact" className="hover:text-[#0F172A]">Contact</a></li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0F172A] mb-3">
                Account &amp; Legal
              </h3>
              <ul className="space-y-2 text-xs text-[#64748B]">
                <li><Link to="/login" className="hover:text-[#0F172A]">Login</Link></li>
                <li><Link to="/register" className="hover:text-[#0F172A]">Register</Link></li>
                <li><Link to="/privacy-policy" className="hover:text-[#0F172A]">Privacy Policy</Link></li>
                <li><Link to="/terms" className="hover:text-[#0F172A]">Terms and Conditions</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0F172A] mb-3">
                Contact
              </h3>
              <p className="text-xs text-[#64748B]">
                Support Email: <span className="text-[#0F172A]">support@bizboost.example</span>
              </p>
              <p className="text-xs text-[#94A3B8] mt-1">Sri Lanka (LKR)</p>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#64748B]">
            <p>&copy; {new Date().getFullYear()} BizBoost AI. All rights reserved.</p>
            <p>Grow Smarter. Manage Better.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
