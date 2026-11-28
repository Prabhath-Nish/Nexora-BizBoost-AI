import React from 'react';
import {
  BrainCircuit,
  ArrowRight,
  RefreshCw,
  Info,
  TrendingUp,
  Lightbulb,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { StatusBadge } from '../components/ui/StatusBadge';
import { formatLKRCompact } from '../utils/format';

export function AdvisorPage({
  recommendations,
  transactions = [],
  products = [],
  marketingTasks = [],
  onRefresh,
  onNavigate,
}) {
  const totalIncome = transactions
    .filter((t) => t.type === 'INCOME')
    .reduce((sum, t) => sum + t.amount, 0);
  const totalExpenses = transactions
    .filter((t) => t.type === 'EXPENSE')
    .reduce((sum, t) => sum + t.amount, 0);
  const netRecorded = totalIncome - totalExpenses;
  const lowStockCount = products.filter((p) => p.currentStock <= p.minStock).length;
  const completedTasks = marketingTasks.filter((t) => t.completed).length;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#1D7AFC] to-[#38BDF8] text-white rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/20 text-xs font-medium text-white">
            <BrainCircuit className="w-3.5 h-3.5" />
            AI Business Advisor
          </div>
          <h1 className="text-xl font-bold tracking-tight">
            Intelligent Insights &amp; Practical Recommendations
          </h1>
          <p className="text-sm text-blue-50">
            Get intelligent insights and practical recommendations based on your business data.
          </p>
        </div>

        <Button
          variant="outline"
          onClick={onRefresh}
          className="shrink-0 bg-white text-[#0F172A] border-transparent hover:bg-blue-50"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </Button>
      </div>

      {/* Demo Disclaimer */}
      <div className="flex items-start gap-2 px-3.5 py-2.5 bg-[#FFFBEB] border border-[#FDE68A] rounded-xl text-xs text-[#92400E]">
        <Info className="w-4 h-4 shrink-0 mt-0.5" />
        <span>
          <strong>Example Demo Recommendations:</strong> The insights below are sample demonstrations generated from FreshMart Grocery&apos;s demo data to illustrate how BizBoost AI highlights actionable priorities.
        </span>
      </div>

      {/* Business Performance Summary */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
        <div className="flex items-center gap-2 mb-3">
          <TrendingUp className="w-4 h-4 text-[#1D7AFC]" />
          <h2 className="text-base font-semibold text-[#0F172A]">Business Performance Snapshot</h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
          <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
            <p className="text-xs text-[#64748B]">Recorded Income</p>
            <p className="text-base font-bold text-[#16A34A] mt-0.5 tabular-nums">
              {formatLKRCompact(totalIncome)}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
            <p className="text-xs text-[#64748B]">Net Recorded Amount</p>
            <p className="text-base font-bold text-[#0F172A] mt-0.5 tabular-nums">
              {formatLKRCompact(netRecorded)}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
            <p className="text-xs text-[#64748B]">Stock Alerts</p>
            <p className="text-base font-bold text-[#D97706] mt-0.5">
              {lowStockCount} products
            </p>
          </div>
          <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
            <p className="text-xs text-[#64748B]">Weekly Marketing</p>
            <p className="text-base font-bold text-[#1D7AFC] mt-0.5">
              {completedTasks} / {marketingTasks.length} done
            </p>
          </div>
        </div>
      </div>

      {/* Recommendations Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {recommendations.map((rec) => (
          <div
            key={rec.id}
            className="bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] flex flex-col justify-between gap-4"
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#1D7AFC]">
                    {rec.category}
                  </span>
                  <span className="text-[10px] font-medium text-[#64748B] bg-[#F8FAFC] border border-[#E2E8F0] px-2 py-0.5 rounded-full">
                    Demo Example
                  </span>
                </div>
                <StatusBadge label={rec.priority} />
              </div>

              <h3 className="text-base font-semibold text-[#0F172A]">{rec.title}</h3>
              {rec.explanation && (
                <p className="text-xs text-[#475569] leading-relaxed">{rec.explanation}</p>
              )}
              <div className="p-2.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
                <p className="text-[11px] font-medium text-[#64748B]">Supporting Data</p>
                <p className="text-xs font-medium text-[#0F172A] mt-0.5">{rec.supportingData}</p>
              </div>
            </div>

            <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between gap-3">
              <span className="text-xs font-medium text-[#0F172A] truncate">
                {rec.suggestedAction}
              </span>
              <Button
                variant="outline"
                size="sm"
                className="shrink-0"
                onClick={() => onNavigate(rec.targetPage)}
              >
                Take Action <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* Growth Opportunities */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-[#D97706]" />
            <h2 className="text-base font-semibold text-[#0F172A]">Growth Opportunities (Demo)</h2>
          </div>
          <span className="text-[11px] text-[#64748B]">Based on FreshMart demo profile</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1.5">
            <p className="text-sm font-semibold text-[#0F172A]">
              Evening Tea &amp; Biscuit Combo Bundles
            </p>
            <p className="text-xs text-[#64748B] leading-relaxed">
              Beverage items like Ceylon Tea 200g and Cream Crackers both have healthy stock levels. Pairing them in a weekend WhatsApp offer can lift average customer spend.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('marketing-promotions')}
              className="text-xs font-semibold text-[#1D7AFC] hover:underline inline-flex items-center gap-1 pt-1"
            >
              Create a promotion <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1.5">
            <p className="text-sm font-semibold text-[#0F172A]">
              WhatsApp Pre-Order List for Regulars
            </p>
            <p className="text-xs text-[#64748B] leading-relaxed">
              Sending a short Friday morning staple price list to repeat customers in Deraniyagala helps lock in weekend basket orders before rush hours.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('marketing-generator')}
              className="text-xs font-semibold text-[#1D7AFC] hover:underline inline-flex items-center gap-1 pt-1"
            >
              Draft WhatsApp post <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
