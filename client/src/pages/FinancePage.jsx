import React, { useState } from 'react';
import {
  TrendingUp,
  Receipt,
  Wallet,
  Clock,
  Plus,
  Search,
  Download,
  Info,
  Edit2,
  Trash2,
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
  Legend,
} from 'recharts';
import { SummaryCard } from '../components/ui/SummaryCard';
import { StatusBadge } from '../components/ui/StatusBadge';
import { DataTable } from '../components/ui/DataTable';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { FormField, inputClass } from '../components/ui/FormField';
import { EmptyState } from '../components/ui/StateViews';
import { formatLKR, formatLKRCompact } from '../utils/format';

const EXPENSE_COLORS = ['#172554', '#2563EB', '#F59E0B', '#64748B', '#16A34A', '#DC2626'];

const INCOME_CATEGORIES = ['Product Sales', 'Service Income', 'Other Income'];
const EXPENSE_CATEGORIES = ['Stock Purchases', 'Rent', 'Electricity', 'Water', 'Transport', 'Salaries', 'Marketing', 'Other Expenses'];

// ─── FINANCE OVERVIEW PAGE ────────────────────────────────────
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
    .reduce((s, t) => s + (t.status === 'Unpaid' ? t.amount : Math.round(t.amount * 0.4)), 0);

  const expenseMap = {};
  transactions
    .filter((t) => t.type === 'EXPENSE')
    .forEach((t) => {
      expenseMap[t.category] = (expenseMap[t.category] || 0) + t.amount;
    });
  const expenseBreakdown = Object.entries(expenseMap).map(([name, value]) => ({ name, value }));

  const latestMonth = monthlySeries[monthlySeries.length - 1];
  const prevMonth = monthlySeries[monthlySeries.length - 2];
  const incomeGrowth = prevMonth
    ? (((latestMonth.income - prevMonth.income) / prevMonth.income) * 100).toFixed(1)
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">Financial Overview</h1>
        <p className="text-sm text-[#64748B] mt-1">
          Understand your business income and expenses with clear financial summaries.
        </p>
      </div>

      {/* Disclaimer */}
      <div className="flex items-start gap-2 px-3 py-2.5 bg-[#FFFBEB] border border-[#FDE68A] rounded-xl text-xs text-[#92400E]">
        <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
        <span>
          <strong>Important:</strong> These are <em>recorded</em> figures based on entries you have made — not certified accounting reports. Net recorded amount = recorded income minus recorded expenses.
        </span>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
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
        />
        <SummaryCard
          title="Outstanding Payments"
          value={formatLKRCompact(unpaid)}
          subtitle="Not yet received"
          icon={Clock}
          tone="orange"
          onClick={() => onNavigate('finance-income')}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 bg-white border border-[#E2E8F0] rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between mb-1">
            <div>
              <h3 className="text-base font-semibold text-[#0F172A]">Monthly Income vs. Expenses</h3>
              <p className="text-xs text-[#64748B]">
                Income growth vs last month:{' '}
                <span className={`font-semibold ${Number(incomeGrowth) >= 0 ? 'text-[#16A34A]' : 'text-[#DC2626]'}`}>
                  {incomeGrowth > 0 ? '+' : ''}{incomeGrowth}%
                </span>
              </p>
            </div>
          </div>
          <div className="h-64 mt-3">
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
                <Tooltip
                  formatter={(val, name) => [formatLKR(val), name]}
                  contentStyle={{ backgroundColor: '#0F172A', border: 'none', borderRadius: '10px', color: '#fff', fontSize: '12px' }}
                  itemStyle={{ color: '#fff' }}
                  labelStyle={{ color: '#93C5FD', fontWeight: 600 }}
                />
                <Legend />
                <Bar dataKey="income" name="Recorded Income" fill="#16A34A" radius={[6, 6, 0, 0]} />
                <Bar dataKey="expenses" name="Recorded Expenses" fill="#DC2626" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 shadow-xs">
          <h3 className="text-base font-semibold text-[#0F172A] mb-3">Expense Breakdown</h3>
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
                    className="w-2.5 h-2.5 rounded-full shrink-0"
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

      {/* Recent Transactions */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-semibold text-[#0F172A]">Recent Transactions</h3>
          <Button variant="ghost" size="sm" onClick={() => onNavigate('finance-transactions')}>
            See All
          </Button>
        </div>
        <div className="divide-y divide-[#E2E8F0]">
          {transactions.slice(0, 5).map((t) => (
            <div key={t.id} className="py-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-medium text-[#0F172A] truncate">{t.description}</p>
                <p className="text-xs text-[#64748B]">
                  {t.category} · {t.date} · {t.method}
                </p>
              </div>
              <div className="text-right shrink-0 flex items-center gap-2">
                <StatusBadge label={t.status} />
                <p
                  className={`text-sm font-semibold tabular-nums ${
                    t.type === 'INCOME' ? 'text-[#16A34A]' : 'text-[#DC2626]'
                  }`}
                >
                  {t.type === 'INCOME' ? '+' : '-'} {formatLKRCompact(t.amount)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Financial Insight */}
      <div className="bg-gradient-to-r from-[#EFF6FF] to-[#F0FDF4] border border-[#BFDBFE] rounded-xl p-5">
        <div className="flex items-start gap-3">
          <TrendingUp className="w-5 h-5 text-[#1D7AFC] shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-[#0F172A]">Financial Insight (Demo)</p>
            <p className="text-sm text-[#64748B] mt-1">
              Your recorded income has grown by{' '}
              <span className="font-semibold text-[#16A34A]">{incomeGrowth}%</span> compared
              to last month. Stock Purchases represent your largest expense category. Consider
              reviewing supplier prices quarterly to identify cost-saving opportunities.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── TRANSACTIONS LEDGER PAGE ─────────────────────────────────
export function TransactionsLedgerPage({
  mode = 'ALL',
  transactions,
  onAddTransaction,
  onUpdateTransaction,
  onDeleteTransaction,
  onExportToast,
}) {
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [typeTabFilter, setTypeTabFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);
  const [form, setForm] = useState({
    type: mode === 'EXPENSE' ? 'EXPENSE' : 'INCOME',
    category: mode === 'EXPENSE' ? 'Stock Purchases' : 'Product Sales',
    amount: '',
    status: 'Paid',
    method: 'Cash',
    date: '2026-11-28',
    description: '',
    notes: '',
  });

  const pageTitle =
    mode === 'INCOME' ? 'Income' :
    mode === 'EXPENSE' ? 'Expenses' :
    mode === 'REPORTS' ? 'Financial Reports' :
    'Transactions';

  const pageDesc =
    mode === 'INCOME' ? 'Record and manage money received by your business.' :
    mode === 'EXPENSE' ? 'Track your business spending and understand where your money goes.' :
    mode === 'REPORTS' ? 'Review your financial performance and identify spending patterns.' :
    'View and manage all your business financial records in one place.';

  const filtered = transactions.filter((t) => {
    const matchesMode = mode === 'ALL' || mode === 'REPORTS' || t.type === mode;
    const matchesTabFilter =
      typeTabFilter === 'All' ||
      (typeTabFilter === 'Income' && t.type === 'INCOME') ||
      (typeTabFilter === 'Expenses' && t.type === 'EXPENSE') ||
      (typeTabFilter === 'Paid' && t.status === 'Paid') ||
      (typeTabFilter === 'Unpaid' && t.status !== 'Paid');
    const matchesSearch =
      t.description.toLowerCase().includes(search.toLowerCase()) ||
      t.category.toLowerCase().includes(search.toLowerCase());
    const matchesDate = !dateFilter || t.date === dateFilter;
    return matchesMode && matchesTabFilter && matchesSearch && matchesDate;
  });

  const totalIn = filtered.filter((t) => t.type === 'INCOME').reduce((s, t) => s + t.amount, 0);
  const totalOut = filtered.filter((t) => t.type === 'EXPENSE').reduce((s, t) => s + t.amount, 0);

  const openEdit = (t) => {
    setEditingTx(t);
    setForm({
      type: t.type || 'INCOME',
      category: t.category || 'Product Sales',
      amount: String(t.amount ?? ''),
      status: t.status || 'Paid',
      method: t.method || 'Cash',
      date: t.date || '2026-11-28',
      description: t.description || '',
      notes: t.notes || '',
    });
    setModalOpen(true);
  };

  const handleCreate = (e) => {
    e.preventDefault();
    if (!form.amount || Number(form.amount) <= 0) return;
    if (editingTx && onUpdateTransaction) {
      onUpdateTransaction({ ...editingTx, ...form, amount: Number(form.amount) });
    } else {
      onAddTransaction({ ...form, amount: Number(form.amount) });
    }
    setEditingTx(null);
    setModalOpen(false);
  };

  const columns = [
    { key: 'date', header: 'Date' },
    {
      key: 'type',
      header: 'Type',
      render: (t) => (
        <span className={`text-xs font-semibold ${t.type === 'INCOME' ? 'text-[#16A34A]' : 'text-[#DC2626]'}`}>
          {t.type === 'INCOME' ? 'Income' : 'Expense'}
        </span>
      ),
    },
    { key: 'description', header: 'Description' },
    { key: 'category', header: 'Category' },
    {
      key: 'status',
      header: 'Status',
      render: (t) => <StatusBadge label={t.status} />,
    },
    { key: 'method', header: 'Method' },
    {
      key: 'amount',
      header: 'Amount',
      align: 'right',
      render: (t) => (
        <span
          className={`font-semibold tabular-nums ${
            t.type === 'INCOME' ? 'text-[#16A34A]' : 'text-[#DC2626]'
          }`}
        >
          {t.type === 'INCOME' ? '+' : '-'} {formatLKRCompact(t.amount)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (t) => (
        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            onClick={() => openEdit(t)}
            aria-label={`Edit ${t.description}`}
            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#1D7AFC]"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          {onDeleteTransaction && (
            <button
              type="button"
              onClick={() => onDeleteTransaction(t.id)}
              aria-label={`Delete ${t.description}`}
              className="p-1.5 rounded-lg text-[#64748B] hover:text-[#DC2626]"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">{pageTitle}</h1>
        <p className="text-sm text-[#64748B] mt-1">{pageDesc}</p>
      </div>

      {/* Summary Row */}
      {(mode === 'ALL' || mode === 'REPORTS') && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-xs">
            <p className="text-xs text-[#64748B]">Recorded Income</p>
            <p className="text-xl font-bold text-[#16A34A] mt-1 tabular-nums">{formatLKRCompact(totalIn)}</p>
          </div>
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-xs">
            <p className="text-xs text-[#64748B]">Recorded Expenses</p>
            <p className="text-xl font-bold text-[#DC2626] mt-1 tabular-nums">{formatLKRCompact(totalOut)}</p>
          </div>
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-xs">
            <p className="text-xs text-[#64748B]">Net Recorded Amount</p>
            <p className={`text-xl font-bold mt-1 tabular-nums ${totalIn - totalOut >= 0 ? 'text-[#0F172A]' : 'text-[#DC2626]'}`}>
              {formatLKRCompact(totalIn - totalOut)}
            </p>
          </div>
        </div>
      )}

      {/* Filter Bar */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-3" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search transactions..."
              aria-label="Search transactions"
              className="w-full h-10 pl-9 pr-3 text-sm bg-[#F6F8FC] border border-[#E2E8F0] rounded-lg"
            />
          </div>
          <input
            type="date"
            aria-label="Filter by date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="h-10 px-3 text-sm bg-[#F6F8FC] border border-[#E2E8F0] rounded-lg"
          />
          {(mode === 'ALL' || mode === 'REPORTS') && (
            <select
              value={typeTabFilter}
              onChange={(e) => setTypeTabFilter(e.target.value)}
              className="h-10 px-3 text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg"
            >
              <option value="All">All</option>
              <option value="Income">Income Only</option>
              <option value="Expenses">Expenses Only</option>
              <option value="Paid">Paid</option>
              <option value="Unpaid">Unpaid / Partial</option>
            </select>
          )}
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
              setEditingTx(null);
              setForm((prev) => ({
                ...prev,
                type: mode === 'EXPENSE' ? 'EXPENSE' : 'INCOME',
                category: mode === 'EXPENSE' ? 'Stock Purchases' : 'Product Sales',
              }));
              setModalOpen(true);
            }}
          >
            <Plus className="w-4 h-4" />
            {mode === 'EXPENSE' ? 'Add Expense' : mode === 'INCOME' ? 'Add Income' : 'Add Entry'}
          </Button>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        emptyState={
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-10 text-center">
            <TrendingUp className="w-10 h-10 text-[#94A3B8] mx-auto mb-3" />
            <p className="text-sm font-semibold text-[#0F172A]">No transactions found</p>
            <p className="text-xs text-[#64748B] mt-1 mb-4">
              {search || dateFilter ? 'Try a different search or date.' : 'Start by recording your first income or expense.'}
            </p>
          </div>
        }
      />

      {/* Add Entry Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.type === 'INCOME' ? 'Record Income' : 'Record Expense'}
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <FormField id="tx-type" label="Type">
              <select
                id="tx-type"
                value={form.type}
                onChange={(e) => setForm({
                  ...form,
                  type: e.target.value,
                  category: e.target.value === 'EXPENSE' ? 'Stock Purchases' : 'Product Sales',
                })}
                disabled={mode === 'INCOME' || mode === 'EXPENSE'}
                className={inputClass}
              >
                <option value="INCOME">Income</option>
                <option value="EXPENSE">Expense</option>
              </select>
            </FormField>
            <FormField id="tx-category" label="Category">
              <select
                id="tx-category"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className={inputClass}
              >
                {(form.type === 'INCOME' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES).map((c) => (
                  <option key={c}>{c}</option>
                ))}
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
                placeholder="0"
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

          <div className="grid grid-cols-2 gap-3">
            <FormField id="tx-status" label="Payment Status">
              <select
                id="tx-status"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className={inputClass}
              >
                <option value="Paid">Paid</option>
                <option value="Unpaid">Unpaid</option>
                <option value="Partial">Partially Paid</option>
              </select>
            </FormField>
            <FormField id="tx-method" label="Payment Method">
              <select
                id="tx-method"
                value={form.method}
                onChange={(e) => setForm({ ...form, method: e.target.value })}
                className={inputClass}
              >
                <option>Cash</option>
                <option>Card</option>
                <option>Bank Transfer</option>
                <option>Mobile Wallet</option>
              </select>
            </FormField>
          </div>

          <FormField id="tx-desc" label="Description / Note" required>
            <input
              id="tx-desc"
              type="text"
              required
              placeholder="e.g., Morning counter cash sales"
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
              Save Record
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
