import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Users,
  Building2,
  Wallet,
  AlertTriangle,
  ShieldCheck,
  RefreshCw,
  Search,
  Activity,
  Sparkles,
  CheckCircle2,
  Ban,
  TrendingUp,
  TrendingDown,
} from 'lucide-react';
import { SummaryCard } from '../components/ui/SummaryCard';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Button } from '../components/ui/Button';
import { LoadingState, ErrorState } from '../components/ui/StateViews';
import { api } from '../api/client';
import { formatLKR, formatLKRCompact } from '../utils/format';
import { getDemoAdminSnapshot } from '../data/demoAccounts';

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'users', label: 'Users' },
  { id: 'businesses', label: 'Businesses' },
];

export function AdminDashboardPage({
  isDemoMode = false,
  isAuthenticated = false,
  currentUserId = null,
  initialTab = 'overview',
  onTabChange,
  onShowToast,
}) {
  const [activeTab, setActiveTab] = useState(initialTab || 'overview');

  useEffect(() => {
    if (initialTab && TABS.some((t) => t.id === initialTab)) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  const selectTab = (tabId) => {
    setActiveTab(tabId);
    onTabChange?.(tabId);
  };

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [businesses, setBusinesses] = useState([]);

  const [userSearch, setUserSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [businessSearch, setBusinessSearch] = useState('');
  const [updatingUserId, setUpdatingUserId] = useState(null);

  const loadAdminData = useCallback(async () => {
    if (isDemoMode || !isAuthenticated) {
      const snap = getDemoAdminSnapshot();
      setOverview(snap.overview);
      setUsers(snap.users);
      setBusinesses(snap.businesses);
      setError('');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const [ovRes, usersRes, bizRes] = await Promise.all([
        api.admin.overview(),
        api.admin.users({ limit: 50 }),
        api.admin.businesses({ limit: 50 }),
      ]);
      setOverview(ovRes);
      setUsers(usersRes.items || []);
      setBusinesses(bizRes.items || []);
    } catch (err) {
      setError(err.message || 'Failed to load admin data');
    } finally {
      setLoading(false);
    }
  }, [isDemoMode, isAuthenticated]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const handleToggleUserStatus = async (userRow) => {
    const nextActive = !userRow.isActive;
    if (isDemoMode || !isAuthenticated) {
      setUsers((prev) =>
        prev.map((u) => (u._id === userRow._id ? { ...u, isActive: nextActive } : u))
      );
      onShowToast?.(`${userRow.name} ${nextActive ? 'activated' : 'disabled'} (Demo)`);
      return;
    }

    setUpdatingUserId(userRow._id);
    try {
      const res = await api.admin.updateUser(userRow._id, { isActive: nextActive });
      setUsers((prev) =>
        prev.map((u) => (u._id === userRow._id ? { ...u, isActive: res.user.isActive } : u))
      );
      onShowToast?.(`${userRow.name} marked as ${nextActive ? 'Active' : 'Disabled'}`);
    } catch (err) {
      onShowToast?.(err.message);
    } finally {
      setUpdatingUserId(null);
    }
  };

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const matchesRole = roleFilter === 'ALL' || u.role === roleFilter;
      const q = userSearch.trim().toLowerCase();
      const matchesSearch =
        !q ||
        u.name?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q) ||
        u.business?.businessName?.toLowerCase().includes(q);
      return matchesRole && matchesSearch;
    });
  }, [users, roleFilter, userSearch]);

  const filteredBusinesses = useMemo(() => {
    const q = businessSearch.trim().toLowerCase();
    if (!q) return businesses;
    return businesses.filter(
      (b) =>
        b.businessName?.toLowerCase().includes(q) ||
        b.businessType?.toLowerCase().includes(q) ||
        b.location?.toLowerCase().includes(q) ||
        b.owner?.name?.toLowerCase().includes(q)
    );
  }, [businesses, businessSearch]);

  if (loading && !overview) {
    return <LoadingState label="Loading admin console..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={loadAdminData} />;
  }

  const netProfitWhole = Math.round((overview?.financial?.netProfitMinor || 0) / 100);
  const incomeWhole = Math.round((overview?.financial?.incomeMinor || 0) / 100);
  const expenseWhole = Math.round((overview?.financial?.expenseMinor || 0) / 100);
  const alertTotal =
    (overview?.inventory?.lowStockCount || 0) + (overview?.inventory?.outOfStockCount || 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 sm:p-6 shadow-[0_2px_10px_rgba(15,23,42,0.03)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#EFF6FF] text-[#1D7AFC] border border-blue-200">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              Admin Console
            </span>
            <StatusBadge
              label={
                isDemoMode ? 'Demo Mode' : overview?.system?.databaseConnected ? 'Live' : 'Warning'
              }
            />
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A] tracking-tight">
            Platform Administration
          </h2>
          <p className="text-sm text-[#64748B]">
            Manage users, businesses, and monitor platform health.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={loadAdminData} disabled={loading}>
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <SummaryCard
          title="Total Users"
          value={overview?.users?.total ?? 0}
          subtitle={`${overview?.users?.active ?? 0} active · ${overview?.users?.admins ?? 0} admin`}
          icon={Users}
          tone="blue"
          onClick={() => selectTab('users')}
        />
        <SummaryCard
          title="Businesses"
          value={overview?.businesses?.total ?? 0}
          subtitle={`${overview?.inventory?.totalProducts ?? 0} products tracked`}
          icon={Building2}
          tone="navy"
          onClick={() => selectTab('businesses')}
        />
        <SummaryCard
          title="Platform Income"
          value={formatLKR(incomeWhole)}
          subtitle={`Expenses: ${formatLKRCompact(expenseWhole)}`}
          icon={netProfitWhole >= 0 ? TrendingUp : TrendingDown}
          tone={netProfitWhole >= 0 ? 'green' : 'red'}
        />
        <SummaryCard
          title="Stock Alerts"
          value={`${alertTotal}`}
          subtitle={`${overview?.inventory?.outOfStockCount ?? 0} out of stock`}
          icon={AlertTriangle}
          tone={alertTotal > 0 ? 'orange' : 'green'}
        />
      </div>

      {/* Tab Navigation */}
      <div className="flex items-center gap-2 border-b border-[#E2E8F0] pb-3">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => selectTab(tab.id)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? 'bg-[#1D7AFC] text-white shadow-xs'
                : 'bg-white border border-[#E2E8F0] text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Financials */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#0F172A]">Platform Financials</h3>
              <Wallet className="w-4 h-4 text-[#1D7AFC]" aria-hidden="true" />
            </div>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-[#64748B]">Gross Income</dt>
                <dd className="font-semibold text-[#16A34A] tabular-nums">{formatLKR(incomeWhole)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#64748B]">Expenses</dt>
                <dd className="font-semibold text-[#DC2626] tabular-nums">{formatLKR(expenseWhole)}</dd>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#E2E8F0]">
                <dt className="text-[#64748B]">Net Profit</dt>
                <dd className={`font-bold tabular-nums ${netProfitWhole >= 0 ? 'text-[#16A34A]' : 'text-[#DC2626]'}`}>
                  {formatLKR(netProfitWhole)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#64748B]">Total Transactions</dt>
                <dd className="font-semibold text-[#0F172A] tabular-nums">
                  {overview?.financial?.totalTransactions ?? 0}
                </dd>
              </div>
            </dl>
          </div>

          {/* Inventory & AI */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#0F172A]">Inventory & AI</h3>
              <Sparkles className="w-4 h-4 text-[#1D7AFC]" aria-hidden="true" />
            </div>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-[#64748B]">Total Products</dt>
                <dd className="font-semibold text-[#0F172A] tabular-nums">
                  {overview?.inventory?.totalProducts ?? 0}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#64748B]">Low Stock Items</dt>
                <dd className="font-semibold text-[#D97706] tabular-nums">
                  {overview?.inventory?.lowStockCount ?? 0}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#64748B]">AI Recommendations</dt>
                <dd className="font-semibold text-[#1D7AFC] tabular-nums">
                  {overview?.marketingAndAi?.recommendations ?? 0}
                </dd>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#E2E8F0]">
                <dt className="text-[#64748B]">Marketing Plans</dt>
                <dd className="font-semibold text-[#0F172A] tabular-nums">
                  {overview?.marketingAndAi?.weeklyPlans ?? 0}
                </dd>
              </div>
            </dl>
          </div>

          {/* System Status */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#0F172A]">System Status</h3>
              <Activity className="w-4 h-4 text-[#16A34A]" aria-hidden="true" />
            </div>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-[#64748B]">Database</dt>
                <dd className={`font-semibold ${overview?.system?.databaseConnected ? 'text-[#16A34A]' : 'text-[#DC2626]'}`}>
                  {overview?.system?.databaseConnected ? 'Connected' : 'Disconnected'}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#64748B]">Mode</dt>
                <dd className="font-semibold text-[#0F172A]">{overview?.system?.mode || 'LIVE'}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#64748B]">Active Users</dt>
                <dd className="font-semibold text-[#0F172A] tabular-nums">
                  {overview?.users?.active ?? 0}
                </dd>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#E2E8F0]">
                <dt className="text-[#64748B]">Notifications (Unread)</dt>
                <dd className="font-semibold text-[#D97706] tabular-nums">
                  {overview?.notifications?.unread ?? 0}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 justify-between">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-2.5" aria-hidden="true" />
              <input
                type="search"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search by name, email or business..."
                aria-label="Search users"
                className="w-full h-9 pl-9 pr-3 text-sm bg-[#F6F8FC] border border-[#E2E8F0] rounded-full focus:outline-none focus:bg-white focus:border-[#1D7AFC]"
              />
            </div>
            <div className="flex items-center gap-2">
              {['ALL', 'OWNER', 'STAFF', 'ADMIN'].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRoleFilter(r)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border ${
                    roleFilter === r
                      ? 'bg-[#EFF6FF] text-[#1D7AFC] border-[#1D7AFC]'
                      : 'bg-white text-[#64748B] border-[#E2E8F0] hover:text-[#0F172A]'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-xs font-semibold text-[#64748B] uppercase">
                  <th className="py-3 pr-4">User</th>
                  <th className="py-3 pr-4">Business</th>
                  <th className="py-3 pr-4">Role</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {filteredUsers.map((u) => {
                  const isSelf = currentUserId && u._id === currentUserId;
                  return (
                    <tr key={u._id} className="hover:bg-[#F8FAFC]">
                      <td className="py-3 pr-4">
                        <p className="font-medium text-[#0F172A]">{u.name}</p>
                        <p className="text-xs text-[#64748B]">{u.email}</p>
                      </td>
                      <td className="py-3 pr-4">
                        {u.business ? (
                          <div>
                            <p className="text-[#0F172A] font-medium">{u.business.businessName}</p>
                            <p className="text-xs text-[#64748B]">{u.business.businessType}</p>
                          </div>
                        ) : (
                          <span className="text-xs text-[#94A3B8]">Platform Account</span>
                        )}
                      </td>
                      <td className="py-3 pr-4">
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                            u.role === 'ADMIN'
                              ? 'bg-[#EFF6FF] text-[#1D7AFC]'
                              : u.role === 'OWNER'
                              ? 'bg-green-50 text-[#16A34A]'
                              : 'bg-[#F1F5F9] text-[#475569]'
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3 pr-4">
                        <StatusBadge label={u.isActive ? 'Active' : 'Unpaid'} />
                      </td>
                      <td className="py-3 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={isSelf || updatingUserId === u._id}
                          onClick={() => handleToggleUserStatus(u)}
                        >
                          {u.isActive ? (
                            <>
                              <Ban className="w-3.5 h-3.5" />
                              Disable
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Activate
                            </>
                          )}
                        </Button>
                      </td>
                    </tr>
                  );
                })}
                {filteredUsers.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-sm text-[#64748B]">
                      No matching users found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Businesses Tab */}
      {activeTab === 'businesses' && (
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-4">
          <div className="relative max-w-sm">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-2.5" aria-hidden="true" />
            <input
              type="search"
              value={businessSearch}
              onChange={(e) => setBusinessSearch(e.target.value)}
              placeholder="Search by name, type, or location..."
              aria-label="Search businesses"
              className="w-full h-9 pl-9 pr-3 text-sm bg-[#F6F8FC] border border-[#E2E8F0] rounded-full focus:outline-none focus:bg-white focus:border-[#1D7AFC]"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-xs font-semibold text-[#64748B] uppercase">
                  <th className="py-3 pr-4">Business</th>
                  <th className="py-3 pr-4">Owner</th>
                  <th className="py-3 pr-4">Products</th>
                  <th className="py-3 pr-4">Stock Status</th>
                  <th className="py-3 pr-4">Income</th>
                  <th className="py-3 text-right">Expenses</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {filteredBusinesses.map((b) => {
                  const incWhole = Math.round((b.metrics?.incomeMinor || 0) / 100);
                  const expWhole = Math.round((b.metrics?.expenseMinor || 0) / 100);
                  return (
                    <tr key={b._id} className="hover:bg-[#F8FAFC]">
                      <td className="py-3 pr-4">
                        <p className="font-semibold text-[#0F172A]">{b.businessName}</p>
                        <p className="text-xs text-[#64748B]">
                          {b.businessType} · {b.location}
                        </p>
                      </td>
                      <td className="py-3 pr-4">
                        <p className="text-[#0F172A]">{b.owner?.name || '—'}</p>
                        <p className="text-xs text-[#64748B]">{b.owner?.email || ''}</p>
                      </td>
                      <td className="py-3 pr-4 tabular-nums font-medium text-[#0F172A]">
                        {b.metrics?.productCount ?? 0}
                      </td>
                      <td className="py-3 pr-4">
                        <StatusBadge
                          label={(b.metrics?.lowStockCount ?? 0) > 0 ? 'Low Stock' : 'In Stock'}
                        />
                        {(b.metrics?.lowStockCount ?? 0) > 0 && (
                          <span className="ml-1.5 text-xs tabular-nums text-[#64748B]">
                            {b.metrics.lowStockCount} low
                          </span>
                        )}
                      </td>
                      <td className="py-3 pr-4 tabular-nums font-semibold text-[#16A34A]">
                        {formatLKR(incWhole)}
                      </td>
                      <td className="py-3 text-right tabular-nums font-semibold text-[#DC2626]">
                        {formatLKR(expWhole)}
                      </td>
                    </tr>
                  );
                })}
                {filteredBusinesses.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-sm text-[#64748B]">
                      No businesses match your search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
