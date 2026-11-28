import React, { useState } from 'react';
import {
  Zap,
  Sparkles,
  Package,
  Wallet,
  CalendarDays,
  Check,
  TrendingUp,
  Bell,
  Globe,
  ShieldCheck,
  Clock,
  ArrowRight,
} from 'lucide-react';
import { Button } from '../components/ui/Button';

export function LandingPage({ onEnterApp }) {
  const [billing, setBilling] = useState('monthly');

  return (
    <div className="min-h-screen bg-white text-[#0F172A]">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-[#E2E8F0]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#1D7AFC] text-white flex items-center justify-center shadow-xs">
              <Zap className="w-4 h-4" />
            </div>
            <span className="text-base font-bold tracking-tight text-[#0F172A]">
              BizBoost AI
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#64748B]">
            <a href="#features" className="hover:text-[#0F172A] transition-colors">
              Features
            </a>
            <a href="#why" className="hover:text-[#0F172A] transition-colors">
              Why BizBoost
            </a>
            <a href="#pricing" className="hover:text-[#0F172A] transition-colors">
              Pricing
            </a>
          </nav>

          <Button variant="outline" size="sm" onClick={onEnterApp}>
            Sign In
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-16 lg:pt-14 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-medium text-[#475569]">
              <span className="px-2 py-0.5 rounded-full bg-[#0F172A] text-white text-[10px] font-semibold">
                NEW
              </span>
              <span>Built for Sri Lankan small businesses (LKR)</span>
            </div>

            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-[#0F172A] leading-[1.12]">
              One Simple Platform for Your Stock, Cash &amp; Marketing
            </h1>

            <p className="text-base text-[#64748B] leading-relaxed max-w-xl">
              Stop juggling notebooks and guesswork. Track inventory, log daily money in and out,
              and get ready-to-post weekly marketing plans in English, Sinhala, or Tamil.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button variant="primary" size="lg" onClick={onEnterApp}>
                Try it for free
                <ArrowRight className="w-4 h-4" />
              </Button>
              <Button variant="outline" size="lg" onClick={onEnterApp}>
                Open Live Demo
              </Button>
            </div>
          </div>

          {/* Right Sky-Blue Framed Dashboard Preview */}
          <div className="lg:col-span-6">
            <div className="relative rounded-3xl p-5 sm:p-7 bg-gradient-to-br from-[#60A5FA] via-[#38BDF8] to-[#1D7AFC] shadow-xl overflow-hidden">
              {/* Soft clouds / glow */}
              <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-white/25 blur-2xl pointer-events-none" />
              <div className="absolute -bottom-10 -left-10 w-40 h-40 rounded-full bg-white/20 blur-2xl pointer-events-none" />

              {/* Floating White Dashboard Card */}
              <div className="relative bg-white rounded-2xl shadow-2xl border border-white/60 p-4 sm:p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-[#0F172A]">Good Morning, Kavinda!</p>
                    <p className="text-[11px] text-[#64748B]">FreshMart Grocery • Deraniyagala</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#EFF6FF] text-[#1D7AFC] text-[11px] font-semibold">
                    Live Preview
                  </span>
                </div>

                {/* Mini KPI Row */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                    <p className="text-[11px] text-[#64748B]">Recorded Income</p>
                    <p className="text-lg font-bold text-[#0F172A] tabular-nums mt-0.5">
                      LKR 485,000
                    </p>
                    <span className="inline-block mt-1 px-1.5 py-0.5 rounded-full bg-emerald-50 text-[#16A34A] text-[10px] font-semibold">
                      +13% this month
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                    <p className="text-[11px] text-[#64748B]">Low Stock Alerts</p>
                    <p className="text-lg font-bold text-[#0F172A] tabular-nums mt-0.5">
                      4 Items
                    </p>
                    <span className="inline-block mt-1 px-1.5 py-0.5 rounded-full bg-amber-50 text-[#D97706] text-[10px] font-semibold">
                      Restock ready
                    </span>
                  </div>
                </div>

                {/* Mini Bar Chart mimicking reference image */}
                <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-[#0F172A]">Monthly Revenue</span>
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

      {/* Power Features Section */}
      <section id="features" className="bg-[#F8FAFC] border-y border-[#E2E8F0] py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E2E8F0] text-xs font-semibold text-[#1D7AFC] shadow-2xs">
              <Sparkles className="w-3.5 h-3.5" />
              Power Features
            </span>
            <h2 className="text-3xl font-bold tracking-tight text-[#0F172A]">
              Everything You Need, Without the Clutter
            </h2>
            <p className="text-sm text-[#64748B]">
              Designed for busy shop and café owners—clear numbers, fast actions, zero jargon.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                icon: CalendarDays,
                title: 'Weekly AI Marketing Plan',
                desc: 'Get 5 ready-to-post tasks (Mon–Fri) in English, Sinhala, or Tamil. Copy and post in minutes.',
                tag: 'Mon–Fri Checklist',
              },
              {
                icon: Package,
                title: 'Smart Stock & Alerts',
                desc: 'Know what is running low before you run out, with simple one-tap In and Out tracking.',
                tag: 'Auto Reorder Tips',
              },
              {
                icon: Wallet,
                title: 'Money In & Money Out',
                desc: 'Track daily sales, expenses, and unpaid bills in LKR with clean monthly charts.',
                tag: 'Clear Cash Flow',
              },
              {
                icon: TrendingUp,
                title: 'AI Business Advisor',
                desc: 'Turn your real shop numbers into simple, practical next steps every week.',
                tag: 'Data-Backed Tips',
              },
            ].map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="bg-white border border-[#E2E8F0] rounded-2xl p-6 shadow-xs hover:shadow-md transition-shadow"
                >
                  <div className="h-28 rounded-xl bg-gradient-to-br from-[#EFF6FF] to-[#F8FAFC] border border-[#E2E8F0] p-4 flex items-center justify-between mb-5">
                    <div className="w-12 h-12 rounded-2xl bg-[#1D7AFC] text-white flex items-center justify-center shadow-sm">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="px-3 py-1 rounded-full bg-white border border-[#E2E8F0] text-xs font-semibold text-[#0F172A]">
                      {f.tag}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-[#0F172A]">{f.title}</h3>
                  <p className="text-sm text-[#64748B] mt-1.5 leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why BizBoost AI Section */}
      <section id="why" className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-xl mx-auto space-y-3 mb-12">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EFF6FF] text-xs font-semibold text-[#1D7AFC]">
              Why BizBoost AI
            </span>
            <h2 className="text-3xl font-bold tracking-tight text-[#0F172A]">
              Built for Real Shop Owners
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              { icon: Clock, title: '5-Minute Daily Routine', desc: 'Log stock or sales in seconds on your phone.' },
              { icon: Globe, title: 'Sinhala, Tamil & English', desc: 'Generate local posts in your customers’ language.' },
              { icon: Bell, title: 'Early Stock Warnings', desc: 'Spot low items before weekend rushes hit.' },
              { icon: ShieldCheck, title: 'Accurate Math', desc: 'Your numbers are calculated reliably—never guessed.' },
              { icon: Sparkles, title: 'Ready-to-Copy Drafts', desc: 'Edit and copy WhatsApp & Instagram posts easily.' },
              { icon: Zap, title: 'Works on Any Phone', desc: 'Clean mobile layout with zero clutter.' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="p-5 rounded-2xl bg-white border border-[#E2E8F0] shadow-2xs"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#1D7AFC] flex items-center justify-center mb-3">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-semibold text-[#0F172A]">{item.title}</h3>
                  <p className="text-xs text-[#64748B] mt-1 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="bg-[#F8FAFC] border-t border-[#E2E8F0] py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="text-center space-y-3 mb-10">
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-white border border-[#E2E8F0] text-xs font-semibold text-[#1D7AFC]">
              Pricing
            </span>
            <h2 className="text-3xl font-bold tracking-tight text-[#0F172A]">
              Choose Your Perfect Plan
            </h2>
            <div className="inline-flex p-1 rounded-full bg-white border border-[#E2E8F0]">
              <button
                type="button"
                onClick={() => setBilling('monthly')}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                  billing === 'monthly' ? 'bg-[#0F172A] text-white' : 'text-[#64748B]'
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setBilling('yearly')}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                  billing === 'yearly' ? 'bg-[#0F172A] text-white' : 'text-[#64748B]'
                }`}
              >
                Yearly (Save 20%)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                name: 'Starter',
                price: billing === 'monthly' ? 'LKR 1,900' : 'LKR 1,500',
                desc: 'Great for solo shop & café owners',
                features: ['Up to 50 products', 'Weekly AI marketing plan', 'Money In & Out tracking'],
                featured: false,
              },
              {
                name: 'Pro',
                price: billing === 'monthly' ? 'LKR 3,900' : 'LKR 3,100',
                desc: 'For growing retail & food businesses',
                features: ['Unlimited products', 'Sinhala, Tamil & English AI', 'AI Business Advisor & Alerts'],
                featured: true,
              },
              {
                name: 'Multi-Branch',
                price: 'Custom',
                desc: 'For teams & multiple locations',
                features: ['Multiple branches', 'Staff accounts', 'Priority onboarding support'],
                featured: false,
              },
            ].map((plan) => (
              <div
                key={plan.name}
                className={`bg-white rounded-2xl p-6 flex flex-col justify-between ${
                  plan.featured
                    ? 'border-2 border-[#1D7AFC] shadow-lg'
                    : 'border border-[#E2E8F0] shadow-xs'
                }`}
              >
                <div>
                  <p className="text-sm font-semibold text-[#0F172A]">{plan.name}</p>
                  <p className="text-3xl font-bold text-[#0F172A] mt-3 tabular-nums">
                    {plan.price}
                    {plan.price !== 'Custom' && (
                      <span className="text-xs font-normal text-[#64748B]"> / month</span>
                    )}
                  </p>
                  <p className="text-xs text-[#64748B] mt-1">{plan.desc}</p>

                  <ul className="mt-6 space-y-2.5">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-center gap-2 text-xs text-[#0F172A]">
                        <Check className="w-4 h-4 text-[#1D7AFC] shrink-0" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Button
                  variant={plan.featured ? 'primary' : 'outline'}
                  className="w-full mt-6"
                  onClick={onEnterApp}
                >
                  {plan.price === 'Custom' ? 'Try Demo' : 'Start Free Trial'}
                </Button>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
