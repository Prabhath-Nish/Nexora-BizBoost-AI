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
  Package,
  Sparkles,
  Bell,
  CheckCircle2,
  Ban,
  ArrowUpRight,
} from 'lucide-react';
import { SummaryCard } from '../components/ui/SummaryCard';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Button } from '../components/ui/Button';
import { LoadingState, ErrorState } from '../components/ui/StateViews';
import { api } from '../api/client';
import { formatLKR, formatLKRCompact } from '../utils/format';
import { DEMO_ACCOUNTS, getDemoAdminSnapshot } from '../data/demoAccounts';

const TABS = [
  { id: 'overview', label: 'Platform Overview' },
  { id: 'users', label: 'Users' },
  { id: 'businesses', label: 'Businesses' },
  { id: 'audit', label: 'Activity Feed' },
];

export function AdminDashboardPage({
  isDemoMode = false,
  isAuthenticated = false,
  currentUserId = null,
  onSelectDemoAccount,
  onShowToast,
}) {
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [businesses, setBusinesses] = useState([]);
  const [audit, setAudit] = useState({
    stockMovements: [],
    transactions: [],
    notifications: [],
    recommendations: [],
  });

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
      setAudit(snap.audit);
      setError('');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const [ovRes, usersRes, bizRes, auditRes] = await Promise.all([
        api.admin.overview(),
        api.admin.users({ limit: 50 }),
        api.admin.businesses({ limit: 50 }),
        api.admin.audit(),
      ]);
      setOverview(ovRes);
      setUsers(usersRes.items || []);
      setBusinesses(bizRes.items || []);
      setAudit(
        auditRes || {
          stockMovements: [],
          transactions: [],
          notifications: [],
          recommendations: [],
        }
      );
    } catch (err) {
      setError(err.message || 'Failed to load admin console data');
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
      onShowToast?.(`${userRow.name} ${nextActive ? 'activated' : 'disabled'} (Demo Preview)`);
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
    return <LoadingState label="Loading platform monitor data..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={loadAdminData} />;
  }

  const netProfitWhole = Math.round((overview?.financial?.netProfitMinor || 0) / 100);
  const incomeWhole = Math.round((overview?.financial?.incomeMinor || 0) / 100);
  const expenseWhole = Math.round((overview?.financial?.expenseMinor || 0) / 100);
  const unpaidWhole = Math.round((overview?.financial?.unpaidMinor || 0) / 100);
  const alertTotal =
    (overview?.inventory?.lowStockCount || 0) + (overview?.inventory?.outOfStockCount || 0);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 sm:p-6 shadow-[0_2px_10px_rgba(15,23,42,0.03)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#EFF6FF] text-[#1D7AFC] border border-blue-200">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              Platform Admin Monitor
            </span>
            <StatusBadge
              label={
                overview?.system?.databaseConnected
                  ? isDemoMode
                    ? 'Demo Snapshot'
                    : 'Active'
                  : 'Warning'
              }
            />
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A] tracking-tight">
            System & Tenant Operations Console
          </h2>
          <p className="text-sm text-[#64748B]">
            Monitor registered users, SME businesses, LKR cashflow volume, stock risk, and AI/audit logs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={loadAdminData} disabled={loading}>
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <SummaryCard
          title="Registered Users"
          value={overview?.users?.total ?? 0}
          subtitle={`${overview?.users?.active ?? 0} active · ${overview?.users?.admins ?? 0} admin`}
          icon={Users}
          tone="blue"
          onClick={() => setActiveTab('users')}
        />
        <SummaryCard
          title="Monitored Businesses"
          value={overview?.businesses?.total ?? 0}
          subtitle={`${overview?.inventory?.totalProducts ?? 0} products across tenants`}
          icon={Building2}
          tone="navy"
          onClick={() => setActiveTab('businesses')}
        />
        <SummaryCard
          title="Platform Net Cashflow"
          value={formatLKR(netProfitWhole)}
          subtitle={`In: ${formatLKRCompact(incomeWhole)} · Out: ${formatLKRCompact(expenseWhole)}`}
          icon={Wallet}
          tone={netProfitWhole >= 0 ? 'green' : 'red'}
          onClick={() => setActiveTab('audit')}
        />
        <SummaryCard
          title="Inventory & Alert Risk"
          value={`${alertTotal} alerts`}
          subtitle={`${overview?.inventory?.outOfStockCount ?? 0} out of stock · ${
            overview?.notifications?.unread ?? 0
          } unread`}
          icon={AlertTriangle}
          tone={alertTotal > 0 ? 'orange' : 'green'}
          onClick={() => setActiveTab('audit')}
        />
      </div>

      {/* Tab Navigation */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#E2E8F0] pb-3">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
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
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#0F172A]">Platform Financials (LKR)</h3>
                <Wallet className="w-4 h-4 text-[#1D7AFC]" aria-hidden="true" />
              </div>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-[#64748B]">Gross Income</dt>
                  <dd className="font-semibold text-[#16A34A] tabular-nums">{formatLKR(incomeWhole)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#64748B]">Recorded Expenses</dt>
                  <dd className="font-semibold text-[#DC2626] tabular-nums">{formatLKR(expenseWhole)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#64748B]">Outstanding Unpaid</dt>
                  <dd className="font-semibold text-[#D97706] tabular-nums">{formatLKR(unpaidWhole)}</dd>
                </div>
                <div className="flex justify-between pt-2 border-t border-[#E2E8F0]">
                  <dt className="text-[#64748B]">Transactions Logged</dt>
                  <dd className="font-semibold text-[#0F172A] tabular-nums">
                    {overview?.financial?.totalTransactions ?? 0}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#0F172A]">Inventory & AI Usage</h3>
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
                  <dt className="text-[#64748B]">Stock Movements</dt>
                  <dd className="font-semibold text-[#0F172A] tabular-nums">
                    {overview?.inventory?.stockMovements ?? 0}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#64748B]">Weekly Marketing Plans</dt>
                  <dd className="font-semibold text-[#0F172A] tabular-nums">
                    {overview?.marketingAndAi?.weeklyPlans ?? 0}
                  </dd>
                </div>
                <div className="flex justify-between pt-2 border-t border-[#E2E8F0]">
                  <dt className="text-[#64748B]">AI Advisor Insights</dt>
                  <dd className="font-semibold text-[#1D7AFC] tabular-nums">
                    {overview?.marketingAndAi?.recommendations ?? 0}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#0F172A]">System Health</h3>
                <Activity className="w-4 h-4 text-[#16A34A]" aria-hidden="true" />
              </div>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-[#64748B]">Mode</dt>
                  <dd className="font-semibold text-[#0F172A]">{overview?.system?.mode || 'LIVE'}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#64748B]">Database State</dt>
                  <dd className="font-semibold text-[#16A34A]">
                    {overview?.system?.databaseConnected ? 'Connected' : 'Disconnected'}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#64748B]">Active Promotions</dt>
                  <dd className="font-semibold text-[#0F172A] tabular-nums">
                    {overview?.marketingAndAi?.promotions ?? 0}
                  </dd>
                </div>
                <div className="flex justify-between pt-2 border-t border-[#E2E8F0]">
                  <dt className="text-[#64748B]">Notifications (Unread / Total)</dt>
                  <dd className="font-semibold text-[#0F172A] tabular-nums">
                    {overview?.notifications?.unread ?? 0} / {overview?.notifications?.total ?? 0}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Demo Accounts Showcase */}
          {isDemoMode && onSelectDemoAccount && (
            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-semibold text-[#0F172A]">
                    Demo Customer Accounts
                  </h3>
                  <p className="text-xs text-[#64748B]">
                    Open any seeded demo customer workspace directly to inspect their inventory, finance, and marketing pages.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {DEMO_ACCOUNTS.filter((a) => a.role !== 'ADMIN').map((acc) => (
                  <div
                    key={acc.id}
                    className="p-4 rounded-xl border border-[#E2E8F0] bg-[#F6F8FC] flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-[#0F172A]">
                          {acc.businessName}
                        </span>
                        <span className="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-white border border-[#E2E8F0] text-[#1D7AFC]">
                          {acc.businessType}
                        </span>
                      </div>
                      <p className="text-xs text-[#64748B] mt-1">
                        {acc.userName} ({acc.email})
                      </p>
                      <p className="text-xs text-[#475569] mt-2">{acc.description}</p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onSelectDemoAccount(acc.id)}
                      className="w-full justify-center"
                    >
                      Open Customer View
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}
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
                placeholder="Search users by name, email, or business..."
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
                        <StatusBadge label={u.role === 'ADMIN' ? 'Info' : 'Scheduled'} />
                        <span className="ml-1.5 text-xs font-semibold text-[#475569]">{u.role}</span>
                      </td>
                      <td className="py-3 pr-4">
                        <StatusBadge label={u.isActive ? 'Active' : 'Unpaid'} />
                      </td>
                      <td className="py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          {isDemoMode && u.role !== 'ADMIN' && onSelectDemoAccount && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => onSelectDemoAccount(u._id)}
                            >
                              Switch
                            </Button>
                          )}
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
                        </div>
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
              placeholder="Search businesses by name, category, location..."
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
                  <th className="py-3 pr-4">Low Stock</th>
                  <th className="py-3 pr-4">Income (LKR)</th>
                  <th className="py-3 text-right">Expenses (LKR)</th>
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
                        <span className="ml-1.5 text-xs tabular-nums text-[#64748B]">
                          {b.metrics?.lowStockCount ?? 0}
                        </span>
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

      {/* Audit / Activity Feed Tab */}
      {activeTab === 'audit' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Package className="w-4 h-4 text-[#1D7AFC]" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-[#0F172A]">Recent Stock Movements</h3>
            </div>
            <ul className="divide-y divide-[#F1F5F9] text-sm">
              {(audit.stockMovements || []).map((m) => (
                <li key={m._id} className="py-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-medium text-[#0F172A] truncate">
                      {m.productId?.name || 'Product'}{' '}
                      <span className="text-xs font-normal text-[#64748B]">
                        ({m.businessId?.businessName || 'Tenant'})
                      </span>
                    </p>
                    <p className="text-xs text-[#64748B] truncate">{m.reason}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <StatusBadge label={m.type} />
                    <p className="text-xs text-[#64748B] mt-0.5 tabular-nums">Qty {m.quantity}</p>
                  </div>
                </li>
              ))}
              {(!audit.stockMovements || audit.stockMovements.length === 0) && (
                <li className="py-4 text-xs text-[#64748B]">No recent stock movements.</li>
              )}
            </ul>
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Wallet className="w-4 h-4 text-[#16A34A]" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-[#0F172A]">Recent Financial Transactions</h3>
            </div>
            <ul className="divide-y divide-[#F1F5F9] text-sm">
              {(audit.transactions || []).map((tx) => (
                <li key={tx._id} className="py-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-medium text-[#0F172A] truncate">
                      {tx.description || tx.category}
                    </p>
                    <p className="text-xs text-[#64748B] truncate">
                      {tx.businessId?.businessName || 'Tenant'} · {tx.category}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p
                      className={`font-semibold tabular-nums ${
                        tx.type === 'INCOME' ? 'text-[#16A34A]' : 'text-[#DC2626]'
                      }`}
                    >
                      {tx.type === 'INCOME' ? '+' : '-'}
                      {formatLKR(Math.round((tx.amountMinor || 0) / 100))}
                    </p>
                    <p className="text-[11px] text-[#64748B]">{tx.paymentStatus}</p>
                  </div>
                </li>
              ))}
              {(!audit.transactions || audit.transactions.length === 0) && (
                <li className="py-4 text-xs text-[#64748B]">No recent transactions.</li>
              )}
            </ul>
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#D97706]" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-[#0F172A]">Platform Alerts & Notifications</h3>
            </div>
            <ul className="divide-y divide-[#F1F5F9] text-sm">
              {(audit.notifications || []).map((n) => (
                <li key={n._id} className="py-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-medium text-[#0F172A] truncate">{n.title}</p>
                    <p className="text-xs text-[#64748B] truncate">
                      {n.businessId?.businessName || 'Tenant'} · {n.type}
                    </p>
                  </div>
                  <StatusBadge
                    label={
                      n.severity === 'CRITICAL'
                        ? 'Critical'
                        : n.severity === 'WARNING'
                        ? 'Warning'
                        : 'Info'
                    }
                  />
                </li>
              ))}
              {(!audit.notifications || audit.notifications.length === 0) && (
                <li className="py-4 text-xs text-[#64748B]">No recent alerts.</li>
              )}
            </ul>
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#1D7AFC]" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-[#0F172A]">AI Recommendations Issued</h3>
            </div>
            <ul className="divide-y divide-[#F1F5F9] text-sm">
              {(audit.recommendations || []).map((rec) => (
                <li key={rec._id} className="py-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-medium text-[#0F172A] truncate">{rec.title}</p>
                    <p className="text-xs text-[#64748B] truncate">
                      {rec.businessId?.businessName || 'Tenant'} · {rec.category}
                    </p>
                  </div>
                  <StatusBadge
                    label={
                      rec.priority === 'HIGH'
                        ? 'High'
                        : rec.priority === 'MEDIUM'
                        ? 'Medium'
                        : 'Low'
                    }
                  />
                </li>
              ))}
              {(!audit.recommendations || audit.recommendations.length === 0) && (
                <li className="py-4 text-xs text-[#64748B]">No recent AI recommendations.</li>
              )}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
