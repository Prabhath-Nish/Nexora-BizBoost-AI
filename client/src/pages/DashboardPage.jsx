import React, { useState } from 'react';
import {
  TrendingUp,
  Receipt,
  Wallet,
  Package,
  AlertTriangle,
  CheckSquare,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Circle,
  Info,
  Plus,
  FileText,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { SummaryCard } from '../components/ui/SummaryCard';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Button } from '../components/ui/Button';
import { formatLKR, formatLKRCompact, getStockStatus } from '../utils/format';

export function DashboardPage({
  business,
  userName = '',
  isDemoMode = false,
  products,
  transactions,
  monthlySeries,
  marketingTasks,
  onToggleTask,
  recommendations,
  onNavigate,
}) {
  const [dateRange, setDateRange] = useState('This Month');

  const moneyIn = transactions
    .filter((t) => t.type === 'INCOME')
    .reduce((sum, t) => sum + t.amount, 0);
  const moneyOut = transactions
    .filter((t) => t.type === 'EXPENSE')
    .reduce((sum, t) => sum + t.amount, 0);
  const netBalance = moneyIn - moneyOut;

  const lowStockProducts = products.filter((p) => p.currentStock <= p.minStock);
  const pendingTasks = marketingTasks.filter((t) => !t.completed);
  const recentTransactions = transactions.slice(0, 4);

  // Today's date display & dynamic greeting
  const today = new Date();
  const hour = today.getHours();
  const timeGreeting =
    hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';
  const displayName = userName?.trim()?.split(/\s+/)[0] || business?.shortName || 'there';
  const dateStr = today.toLocaleDateString('en-LK', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#64748B]">
            {business.shortName} • {dateStr}
          </p>
          <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight mt-0.5">
            {timeGreeting}, {displayName}! 👋
          </h1>
          <p className="text-sm text-[#64748B] mt-0.5">
            Here's what's happening with your business today.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <label htmlFor="dashboard-range" className="sr-only">Date range</label>
          <select
            id="dashboard-range"
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="h-10 px-4 text-sm font-medium bg-white border border-[#E2E8F0] rounded-full text-[#0F172A]"
          >
            <option value="Today">Today</option>
            <option value="This Week">This Week</option>
            <option value="This Month">This Month</option>
          </select>
          <Button variant="primary" size="md" onClick={() => onNavigate('ai-advisor')}>
            <Sparkles className="w-4 h-4" />
            AI Tips
          </Button>
        </div>
      </div>

      {/* Demo Badge */}
      {isDemoMode && (
        <div className="flex items-center gap-2 px-3 py-2 bg-[#FFFBEB] border border-[#FDE68A] rounded-xl text-xs text-[#92400E] w-fit">
          <Info className="w-3.5 h-3.5 shrink-0" />
          <span>
            <strong>Demo Data:</strong> All figures shown are sample data for{' '}
            {business.name || business.shortName}.
          </span>
        </div>
      )}

      {/* 6 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        <SummaryCard
          title="Recorded Income"
          value={formatLKRCompact(moneyIn)}
          icon={TrendingUp}
          tone="green"
          onClick={() => onNavigate('finance-income')}
        />
        <SummaryCard
          title="Recorded Expenses"
          value={formatLKRCompact(moneyOut)}
          icon={Receipt}
          tone="red"
          onClick={() => onNavigate('finance-expenses')}
        />
        <SummaryCard
          title="Net Recorded Amount"
          value={formatLKRCompact(netBalance)}
          subtitle="Income minus expenses"
          icon={Wallet}
          tone="blue"
          onClick={() => onNavigate('finance-overview')}
        />
        <SummaryCard
          title="Total Products"
          value={products.length}
          icon={Package}
          tone="blue"
          onClick={() => onNavigate('inventory-products')}
        />
        <SummaryCard
          title="Low / Out of Stock"
          value={lowStockProducts.length}
          icon={AlertTriangle}
          tone="orange"
          onClick={() => onNavigate('stock-alerts')}
        />
        <SummaryCard
          title="Marketing Tasks Left"
          value={`${pendingTasks.length} of ${marketingTasks.length}`}
          icon={CheckSquare}
          tone="blue"
          onClick={() => onNavigate('marketing-plans')}
        />
      </div>

      {/* Chart + AI Next Steps */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-semibold text-[#0F172A]">Monthly Revenue</h3>
              <p className="text-xs text-[#64748B]">Recorded income Jun–Nov 2026</p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => onNavigate('finance-overview')}>
              Details <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlySeries} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="month" tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `${Math.round(v / 1000)}k`}
                />
                <Tooltip
                  formatter={(val) => formatLKR(val)}
                  contentStyle={{
                    backgroundColor: '#0F172A',
                    border: 'none',
                    borderRadius: '10px',
                    color: '#FFFFFF',
                    fontSize: '12px',
                  }}
                  itemStyle={{ color: '#FFFFFF' }}
                  labelStyle={{ color: '#93C5FD', fontWeight: 600 }}
                />
                <Bar dataKey="income" name="Income" radius={[8, 8, 0, 0]}>
                  {monthlySeries.map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={
                        index === monthlySeries.length - 1
                          ? '#0F172A'
                          : index >= monthlySeries.length - 3
                          ? '#60A5FA'
                          : '#DBEAFE'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-semibold text-[#0F172A]">AI Business Tips</h3>
              <p className="text-xs text-[#64748B]">Based on your data</p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => onNavigate('ai-advisor')}>
              All Tips
            </Button>
          </div>
          <div className="space-y-3 flex-1">
            {recommendations.slice(0, 3).map((rec) => (
              <button
                key={rec.id}
                type="button"
                onClick={() => onNavigate(rec.targetPage)}
                className="w-full text-left p-3.5 rounded-xl bg-[#F8FAFC] hover:bg-[#EFF6FF] border border-[#E2E8F0] transition-colors flex items-start justify-between gap-3"
              >
                <div className="min-w-0">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#1D7AFC]">
                    {rec.category}
                  </span>
                  <p className="text-sm font-medium text-[#0F172A] mt-0.5 line-clamp-2">
                    {rec.title}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#64748B] shrink-0 mt-1" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
        <h3 className="text-base font-semibold text-[#0F172A] mb-3">Quick Actions</h3>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => onNavigate('inventory-add')}>
            <Plus className="w-3.5 h-3.5" />
            Add Product
          </Button>
          <Button variant="outline" size="sm" onClick={() => onNavigate('finance-income')}>
            <TrendingUp className="w-3.5 h-3.5" />
            Record Income
          </Button>
          <Button variant="outline" size="sm" onClick={() => onNavigate('finance-expenses')}>
            <Receipt className="w-3.5 h-3.5" />
            Record Expense
          </Button>
          <Button variant="outline" size="sm" onClick={() => onNavigate('marketing-plans')}>
            <Sparkles className="w-3.5 h-3.5" />
            Marketing Plan
          </Button>
          <Button variant="outline" size="sm" onClick={() => onNavigate('finance-reports')}>
            <FileText className="w-3.5 h-3.5" />
            View Reports
          </Button>
        </div>
      </div>

      {/* Bottom: Low Stock + Recent Transactions + Weekly Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Low Stock */}
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-base font-semibold text-[#0F172A]">Stock Alerts</h3>
            <Button variant="ghost" size="sm" onClick={() => onNavigate('stock-alerts')}>
              Manage
            </Button>
          </div>
          {lowStockProducts.length === 0 ? (
            <p className="text-sm text-[#64748B] py-4 text-center">
              All stock levels are healthy. No alerts right now.
            </p>
          ) : (
            <div className="divide-y divide-[#E2E8F0]">
              {lowStockProducts.slice(0, 5).map((item) => (
                <div key={item.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#0F172A] truncate">{item.name}</p>
                    <p className="text-xs text-[#64748B]">
                      {item.currentStock} {item.unit} left · Min: {item.minStock}
                    </p>
                  </div>
                  <StatusBadge label={getStockStatus(item)} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* This Week's Marketing Tasks */}
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-base font-semibold text-[#0F172A]">This Week's Marketing</h3>
            <Button variant="ghost" size="sm" onClick={() => onNavigate('marketing-plans')}>
              Open
            </Button>
          </div>
          <div className="divide-y divide-[#E2E8F0]">
            {marketingTasks.map((task) => (
              <button
                key={task.id}
                type="button"
                onClick={() => onToggleTask(task.id)}
                className="w-full py-3 flex items-center justify-between gap-3 text-left"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {task.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0" />
                  ) : (
                    <Circle className="w-5 h-5 text-[#94A3B8] shrink-0" />
                  )}
                  <p
                    className={`text-sm font-medium truncate ${
                      task.completed ? 'line-through text-[#64748B]' : 'text-[#0F172A]'
                    }`}
                  >
                    {task.day}: {task.title}
                  </p>
                </div>
                <span className="text-xs text-[#64748B] shrink-0">{task.platform}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-semibold text-[#0F172A]">Recent Transactions</h3>
          <Button variant="ghost" size="sm" onClick={() => onNavigate('finance-transactions')}>
            See All
          </Button>
        </div>
        <div className="divide-y divide-[#E2E8F0]">
          {recentTransactions.map((t) => (
            <div key={t.id} className="py-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-medium text-[#0F172A] truncate">{t.description}</p>
                <p className="text-xs text-[#64748B]">
                  {t.category} · {t.date} · {t.method}
                </p>
              </div>
              <div className="text-right shrink-0">
                <p
                  className={`text-sm font-semibold tabular-nums ${
                    t.type === 'INCOME' ? 'text-[#16A34A]' : 'text-[#DC2626]'
                  }`}
                >
                  {t.type === 'INCOME' ? '+' : '-'} {formatLKRCompact(t.amount)}
                </p>
                <StatusBadge label={t.status} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
