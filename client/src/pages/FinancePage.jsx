import React, { useState } from 'react';
import {
  TrendingUp,
  Receipt,
  Wallet,
  Clock,
  Plus,
  Search,
  Download,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { SummaryCard } from '../components/ui/SummaryCard';
import { StatusBadge } from '../components/ui/StatusBadge';
import { DataTable } from '../components/ui/DataTable';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { FormField, inputClass } from '../components/ui/FormField';
import { formatLKR, formatLKRCompact } from '../utils/format';

const EXPENSE_COLORS = ['#172554', '#2563EB', '#F59E0B', '#64748B', '#16A34A'];

export function FinanceOverviewPage({ transactions, monthlySeries, onNavigate }) {
  const moneyIn = transactions
    .filter((t) => t.type === 'INCOME')
    .reduce((s, t) => s + t.amount, 0);
  const moneyOut = transactions
    .filter((t) => t.type === 'EXPENSE')
    .reduce((s, t) => s + t.amount, 0);
  const netBalance = moneyIn - moneyOut;
  const unpaid = transactions
    .filter((t) => t.type === 'INCOME' && t.status !== 'Paid')
    .reduce((s, t) => s + (t.status === 'Unpaid' ? t.amount : Math.round(t.amount * 0.23)), 0);

  const expenseMap = {};
  transactions
    .filter((t) => t.type === 'EXPENSE')
    .forEach((t) => {
      expenseMap[t.category] = (expenseMap[t.category] || 0) + t.amount;
    });
  const expenseBreakdown = Object.entries(expenseMap).map(([name, value]) => ({ name, value }));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <SummaryCard
          title="Money In"
          value={formatLKRCompact(moneyIn)}
          icon={TrendingUp}
          tone="green"
          onClick={() => onNavigate('finance-income')}
        />
        <SummaryCard
          title="Money Out"
          value={formatLKRCompact(moneyOut)}
          icon={Receipt}
          tone="red"
          onClick={() => onNavigate('finance-expenses')}
        />
        <SummaryCard
          title="Net Balance"
          value={formatLKRCompact(netBalance)}
          subtitle="Based on recorded entries"
          icon={Wallet}
          tone="navy"
        />
        <SummaryCard
          title="Unpaid"
          value={formatLKRCompact(unpaid)}
          icon={Clock}
          tone="orange"
          onClick={() => onNavigate('finance-income')}
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 bg-white border border-[#E2E8F0] rounded-xl p-5 shadow-xs">
          <h3 className="text-base font-semibold text-[#0F172A] mb-4">Monthly Money In vs. Out</h3>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlySeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="month" tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `${Math.round(v / 1000)}k`}
                />
                <Tooltip formatter={(val) => formatLKR(val)} />
                <Bar dataKey="income" name="Money In" fill="#16A34A" radius={[6, 6, 0, 0]} />
                <Bar dataKey="expenses" name="Money Out" fill="#DC2626" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 shadow-xs">
          <h3 className="text-base font-semibold text-[#0F172A] mb-3">Where Money Went</h3>
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={expenseBreakdown}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={42}
                  outerRadius={68}
                  paddingAngle={3}
                >
                  {expenseBreakdown.map((_, idx) => (
                    <Cell key={idx} fill={EXPENSE_COLORS[idx % EXPENSE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(val) => formatLKR(val)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-1.5 mt-2">
            {expenseBreakdown.map((item, idx) => (
              <div key={item.name} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-[#0F172A]">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: EXPENSE_COLORS[idx % EXPENSE_COLORS.length] }}
                  />
                  {item.name}
                </span>
                <span className="font-semibold tabular-nums">{formatLKRCompact(item.value)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-semibold text-[#0F172A]">Recent Entries</h3>
          <Button variant="ghost" size="sm" onClick={() => onNavigate('finance-transactions')}>
            See All
          </Button>
        </div>
        <div className="divide-y divide-[#E2E8F0]">
          {transactions.slice(0, 4).map((t) => (
            <div key={t.id} className="py-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-medium text-[#0F172A] truncate">{t.description}</p>
                <p className="text-xs text-[#64748B]">
                  {t.category} • {t.date}
                </p>
              </div>
              <p
                className={`text-sm font-semibold tabular-nums shrink-0 ${
                  t.type === 'INCOME' ? 'text-[#16A34A]' : 'text-[#DC2626]'
                }`}
              >
                {t.type === 'INCOME' ? '+' : '-'} {formatLKRCompact(t.amount)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function TransactionsLedgerPage({
  mode = 'ALL',
  transactions,
  onAddTransaction,
  onExportToast,
}) {
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    type: mode === 'EXPENSE' ? 'EXPENSE' : 'INCOME',
    category: mode === 'EXPENSE' ? 'Inventory Restock' : 'Counter Sales',
    amount: '',
    status: 'Paid',
    method: 'Cash',
    date: '2026-11-28',
    description: '',
  });

  const filtered = transactions.filter((t) => {
    const matchesMode = mode === 'ALL' || mode === 'REPORTS' || t.type === mode;
    const matchesSearch =
      t.description.toLowerCase().includes(search.toLowerCase()) ||
      t.category.toLowerCase().includes(search.toLowerCase());
    const matchesDate = !dateFilter || t.date === dateFilter;
    return matchesMode && matchesSearch && matchesDate;
  });

  const handleCreate = (e) => {
    e.preventDefault();
    if (!form.amount || Number(form.amount) <= 0) return;
    onAddTransaction({ ...form, amount: Number(form.amount) });
    setModalOpen(false);
    setForm({ ...form, amount: '', description: '' });
  };

  const columns = [
    { key: 'date', header: 'Date' },
    { key: 'description', header: 'Note' },
    { key: 'category', header: 'Category' },
    {
      key: 'status',
      header: 'Status',
      render: (t) => <StatusBadge label={t.status} />,
    },
    {
      key: 'amount',
      header: 'Amount',
      align: 'right',
      render: (t) => (
        <span
          className={`font-semibold ${
            t.type === 'INCOME' ? 'text-[#16A34A]' : 'text-[#DC2626]'
          }`}
        >
          {t.type === 'INCOME' ? '+' : '-'} {formatLKRCompact(t.amount)}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-3" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search..."
              aria-label="Search transactions"
              className="w-full h-10 pl-9 pr-3 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg"
            />
          </div>
          <input
            type="date"
            aria-label="Filter date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="h-10 px-3 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg"
          />
        </div>

        <div className="flex items-center gap-2">
          {mode === 'REPORTS' && (
            <Button variant="outline" onClick={onExportToast}>
              <Download className="w-4 h-4" />
              Export CSV
            </Button>
          )}
          <Button
            variant="primary"
            onClick={() => {
              setForm((prev) => ({
                ...prev,
                type: mode === 'EXPENSE' ? 'EXPENSE' : 'INCOME',
                category: mode === 'EXPENSE' ? 'Inventory Restock' : 'Counter Sales',
              }));
              setModalOpen(true);
            }}
          >
            <Plus className="w-4 h-4" />
            {mode === 'EXPENSE' ? 'Add Expense' : mode === 'INCOME' ? 'Add Income' : 'Add Entry'}
          </Button>
        </div>
      </div>

      <DataTable columns={columns} data={filtered} />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.type === 'INCOME' ? 'Add Money In' : 'Add Money Out'}
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <FormField id="tx-type" label="Type">
              <select
                id="tx-type"
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className={inputClass}
              >
                <option value="INCOME">Money In</option>
                <option value="EXPENSE">Money Out</option>
              </select>
            </FormField>
            <FormField id="tx-category" label="Category">
              <select
                id="tx-category"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className={inputClass}
              >
                {form.type === 'INCOME' ? (
                  <>
                    <option>Counter Sales</option>
                    <option>Corporate Catering</option>
                    <option>PickMe / Uber Eats</option>
                  </>
                ) : (
                  <>
                    <option>Inventory Restock</option>
                    <option>Utilities</option>
                    <option>Packaging & Supplies</option>
                    <option>Staff & Wages</option>
                  </>
                )}
              </select>
            </FormField>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <FormField id="tx-amount" label="Amount (LKR)" required>
              <input
                id="tx-amount"
                type="number"
                min="1"
                required
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                className={inputClass}
              />
            </FormField>
            <FormField id="tx-date" label="Date" required>
              <input
                id="tx-date"
                type="date"
                required
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className={inputClass}
              />
            </FormField>
          </div>

          <FormField id="tx-desc" label="Short Note" required>
            <input
              id="tx-desc"
              type="text"
              required
              placeholder="e.g., Morning counter cash"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className={inputClass}
            />
          </FormField>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Save
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
