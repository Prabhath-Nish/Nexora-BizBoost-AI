import React from 'react';
import { Bell, Menu, Search, Building2 } from 'lucide-react';

const PAGE_META = {
  admin: { section: 'Administration', title: 'Platform Overview' },
  'admin-users': { section: 'Administration', title: 'Users' },
  'admin-businesses': { section: 'Administration', title: 'Businesses' },
  'admin-audit': { section: 'Administration', title: 'Activity Feed' },
  dashboard: { section: 'Overview', title: 'Dashboard' },
  'marketing-plans': { section: 'Marketing', title: 'Weekly Plans' },
  'marketing-generator': { section: 'Marketing', title: 'Content Generator' },
  'marketing-promotions': { section: 'Marketing', title: 'Promotions' },
  'marketing-reviews': { section: 'Marketing', title: 'Review Replies' },
  'inventory-products': { section: 'Inventory', title: 'All Products' },
  'inventory-add': { section: 'Inventory', title: 'Add / Edit Product' },
  'stock-alerts': { section: 'Inventory', title: 'Stock Alerts' },
  'stock-history': { section: 'Inventory', title: 'Stock History' },
  'finance-overview': { section: 'Finance', title: 'Finance Overview' },
  'finance-income': { section: 'Finance', title: 'Income' },
  'finance-expenses': { section: 'Finance', title: 'Expenses' },
  'finance-transactions': { section: 'Finance', title: 'Transactions' },
  'finance-reports': { section: 'Finance', title: 'Reports' },
  'ai-advisor': { section: 'Intelligence', title: 'AI Business Advisor' },
  notifications: { section: 'Other', title: 'Notifications' },
  settings: { section: 'Other', title: 'Settings' },
};

export function TopBar({
  activePage,
  onOpenMobileMenu,
  searchQuery,
  onSearchChange,
  unreadNotifications,
  onOpenNotifications,
  businesses,
  activeBusinessId,
  onChangeBusiness,
  isAdmin = false,
  userName = '',
}) {
  const meta = PAGE_META[activePage] || { section: 'BizBoost AI', title: 'Dashboard' };
  const displayName = userName?.trim() || (isAdmin ? 'Platform Admin' : 'Business Owner');
  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('') || 'BB';
  const roleLabel = isAdmin ? 'Admin' : 'Owner';

  return (
    <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur-xs border-b border-[#E2E8F0] px-4 sm:px-6 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 -ml-2 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9]"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="min-w-0">
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-[#64748B]">
            <span>{meta.section}</span>
            <span>/</span>
            <span className="text-[#0F172A] font-medium truncate">{meta.title}</span>
          </div>
          <h1 className="text-base sm:text-lg font-semibold text-[#0F172A] truncate">
            {meta.title}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <div className="hidden md:flex items-center relative w-56 lg:w-64">
          <Search
            className="w-4 h-4 text-[#64748B] absolute left-3 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search..."
            aria-label="Global search"
            className="w-full h-9 pl-9 pr-3 text-sm bg-[#F6F8FC] border border-[#E2E8F0] rounded-full text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:bg-white focus:border-[#1D7AFC]"
          />
        </div>

        {!isAdmin && (
          <>
            <div className="hidden sm:flex items-center gap-1.5 bg-[#F6F8FC] border border-[#E2E8F0] rounded-full px-3 h-9">
              <Building2 className="w-4 h-4 text-[#1D7AFC] shrink-0" aria-hidden="true" />
              <select
                aria-label="Select business"
                value={activeBusinessId}
                onChange={(e) => onChangeBusiness(e.target.value)}
                className="text-xs font-medium text-[#0F172A] bg-transparent focus:outline-none pr-1 max-w-[140px] truncate"
              >
                {businesses.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.shortName}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={onOpenNotifications}
              aria-label={`Notifications (${unreadNotifications} unread)`}
              className="relative p-2 rounded-full text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors"
            >
              <Bell className="w-5 h-5" />
              {unreadNotifications > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-[#DC2626] ring-2 ring-white" />
              )}
            </button>
          </>
        )}

        <div
          className="flex items-center gap-2 pl-1 sm:pl-2 border-l border-[#E2E8F0]"
          title={`${displayName} — ${roleLabel}`}
        >
          <div className="w-8 h-8 rounded-full bg-[#1D7AFC] text-white text-xs font-semibold flex items-center justify-center">
            {initials}
          </div>
          <div className="hidden xl:block text-left">
            <p className="text-xs font-semibold text-[#0F172A] leading-none">{displayName}</p>
            <p className="text-[11px] text-[#64748B] mt-0.5 leading-none">{roleLabel}</p>
          </div>
        </div>
      </div>
    </header>
  );
}
