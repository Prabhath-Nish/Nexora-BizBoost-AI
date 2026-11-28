import React from 'react';
import {
  LayoutDashboard,
  CalendarDays,
  Sparkles,
  Tag,
  MessageSquareReply,
  Package,
  PlusCircle,
  AlertTriangle,
  History,
  Wallet,
  TrendingUp,
  Receipt,
  ArrowLeftRight,
  FileBarChart2,
  BrainCircuit,
  Bell,
  Settings,
  ChevronLeft,
  ChevronRight,
  X,
  Zap,
  Globe,
  LogOut,
  ShieldCheck,
} from 'lucide-react';

export const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [{ id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    label: 'Marketing',
    items: [
      { id: 'marketing-plans', label: 'Weekly Plans', icon: CalendarDays },
      { id: 'marketing-generator', label: 'Content Generator', icon: Sparkles },
      { id: 'marketing-promotions', label: 'Promotions', icon: Tag },
      { id: 'marketing-reviews', label: 'Review Replies', icon: MessageSquareReply },
    ],
  },
  {
    label: 'Inventory',
    items: [
      { id: 'inventory-products', label: 'All Products', icon: Package },
      { id: 'inventory-add', label: 'Add Product', icon: PlusCircle },
      { id: 'stock-alerts', label: 'Stock Alerts', icon: AlertTriangle, badgeKey: 'lowStockCount' },
      { id: 'stock-history', label: 'Stock History', icon: History },
    ],
  },
  {
    label: 'Finance',
    items: [
      { id: 'finance-overview', label: 'Finance Overview', icon: Wallet },
      { id: 'finance-income', label: 'Income', icon: TrendingUp },
      { id: 'finance-expenses', label: 'Expenses', icon: Receipt },
      { id: 'finance-transactions', label: 'Transactions', icon: ArrowLeftRight },
      { id: 'finance-reports', label: 'Reports', icon: FileBarChart2 },
    ],
  },
  {
    label: 'Intelligence',
    items: [{ id: 'ai-advisor', label: 'AI Business Advisor', icon: BrainCircuit }],
  },
  {
    label: 'Other',
    items: [
      { id: 'notifications', label: 'Notifications', icon: Bell, badgeKey: 'unreadNotifications' },
      { id: 'settings', label: 'Settings', icon: Settings },
    ],
  },
];

export function Sidebar({
  activePage,
  onNavigate,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  onOpenLanding,
  onLogout,
  badges = {},
  isAdmin = false,
  isDemoMode = false,
  demoAccountId = 'demo-freshmart',
  demoAccounts = [],
  onSelectDemoAccount,
}) {
  const navGroups = isAdmin
    ? [
        {
          label: 'Administration',
          items: [{ id: 'admin', label: 'Admin Monitor', icon: ShieldCheck }],
        },
        ...NAV_GROUPS,
      ]
    : NAV_GROUPS;

  const navContent = (isMobile = false) => (
    <div className="flex flex-col h-full bg-white border-r border-[#E2E8F0]">
      {/* Brand Header */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-[#E2E8F0] shrink-0">
        <button
          type="button"
          onClick={() => {
            onNavigate('dashboard');
            if (isMobile) onCloseMobile();
          }}
          className="flex items-center gap-2.5 min-w-0 text-left"
        >
          <div className="w-9 h-9 rounded-xl bg-[#1D7AFC] text-white flex items-center justify-center shrink-0 shadow-xs">
            <Zap className="w-5 h-5 text-white" aria-hidden="true" />
          </div>
          {(!collapsed || isMobile) && (
            <div className="min-w-0">
              <span className="block text-sm font-bold text-[#0F172A] tracking-tight truncate">
                BizBoost AI
              </span>
              <span className="block text-[11px] text-[#64748B] truncate">
                Smart Business Hub
              </span>
            </div>
          )}
        </button>

        {isMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="p-2 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9]"
          >
            <X className="w-5 h-5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden lg:inline-flex p-1.5 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9]"
          >
            {collapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <ChevronLeft className="w-4 h-4" />
            )}
          </button>
        )}
      </div>

      {/* Navigation Groups */}
      <nav aria-label="Main navigation" className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {navGroups.map((group) => (
          <div key={group.label}>
            {(!collapsed || isMobile) && (
              <p className="px-2.5 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                {group.label}
              </p>
            )}
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.id;
                const badgeValue = item.badgeKey ? badges[item.badgeKey] : 0;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onNavigate(item.id);
                        if (isMobile) onCloseMobile();
                      }}
                      title={collapsed && !isMobile ? item.label : undefined}
                      aria-current={isActive ? 'page' : undefined}
                      className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition-colors duration-150 ${
                        isActive
                          ? 'bg-[#EFF6FF] text-[#1D7AFC] font-semibold'
                          : 'text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon
                          className={`w-4 h-4 shrink-0 ${
                            isActive ? 'text-[#1D7AFC]' : 'text-[#64748B]'
                          }`}
                          aria-hidden="true"
                        />
                        {(!collapsed || isMobile) && (
                          <span className="truncate">{item.label}</span>
                        )}
                      </span>
                      {(!collapsed || isMobile) && badgeValue > 0 && (
                        <span
                          className={`px-2 py-0.5 text-[11px] font-semibold rounded-full tabular-nums ${
                            isActive
                              ? 'bg-[#1D7AFC] text-white'
                              : item.badgeKey === 'lowStockCount'
                              ? 'bg-amber-100 text-[#D97706]'
                              : 'bg-blue-50 text-[#1D7AFC]'
                          }`}
                        >
                          {badgeValue}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Footer Links */}
      <div className="p-3 border-t border-[#E2E8F0] space-y-1.5">
        {isDemoMode && demoAccounts.length > 0 && onSelectDemoAccount && (!collapsed || isMobile) && (
          <div className="mb-2 p-2.5 rounded-xl bg-[#F6F8FC] border border-[#E2E8F0]">
            <label
              htmlFor={isMobile ? 'demo-account-mobile' : 'demo-account-desktop'}
              className="block text-[10px] font-semibold uppercase tracking-wider text-[#64748B] mb-1"
            >
              Demo Account
            </label>
            <select
              id={isMobile ? 'demo-account-mobile' : 'demo-account-desktop'}
              value={demoAccountId}
              onChange={(e) => {
                onSelectDemoAccount(e.target.value);
                if (isMobile) onCloseMobile();
              }}
              className="w-full h-8 px-2 text-xs font-medium bg-white border border-[#E2E8F0] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#1D7AFC]"
            >
              {demoAccounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.businessName} ({acc.role === 'ADMIN' ? 'Admin' : 'Customer'})
                </option>
              ))}
            </select>
          </div>
        )}
        <button
          type="button"
          onClick={() => {
            onOpenLanding();
            if (isMobile) onCloseMobile();
          }}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#64748B] hover:text-[#1D7AFC] hover:bg-[#EFF6FF] transition-colors"
        >
          <Globe className="w-4 h-4 shrink-0" />
          {(!collapsed || isMobile) && <span>Public Website</span>}
        </button>
        {onLogout && (
          <button
            type="button"
            onClick={() => {
              onLogout();
              if (isMobile) onCloseMobile();
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#64748B] hover:text-[#DC2626] hover:bg-red-50 transition-colors"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {(!collapsed || isMobile) && <span>Sign Out</span>}
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={`hidden lg:block fixed inset-y-0 left-0 z-30 transition-all duration-200 ${
          collapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        {navContent(false)}
      </aside>

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-[#0F172A]/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl">
            {navContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}
