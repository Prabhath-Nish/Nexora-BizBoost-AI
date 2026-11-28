import React from 'react';

const BADGE_STYLES = {
  'In Stock': 'bg-emerald-50 text-[#16A34A] border-emerald-200',
  Paid: 'bg-emerald-50 text-[#16A34A] border-emerald-200',
  Completed: 'bg-emerald-50 text-[#16A34A] border-emerald-200',
  Replied: 'bg-emerald-50 text-[#16A34A] border-emerald-200',
  Active: 'bg-emerald-50 text-[#16A34A] border-emerald-200',
  Low: 'bg-slate-100 text-[#64748B] border-[#E2E8F0]',
  IN: 'bg-emerald-50 text-[#16A34A] border-emerald-200',

  'Low Stock': 'bg-amber-50 text-[#D97706] border-amber-200',
  Partial: 'bg-amber-50 text-[#D97706] border-amber-200',
  Medium: 'bg-amber-50 text-[#D97706] border-amber-200',
  Warning: 'bg-amber-50 text-[#D97706] border-amber-200',
  Pending: 'bg-amber-50 text-[#D97706] border-amber-200',
  ADJUSTMENT: 'bg-amber-50 text-[#D97706] border-amber-200',

  'Out of Stock': 'bg-red-50 text-[#DC2626] border-red-200',
  Unpaid: 'bg-red-50 text-[#DC2626] border-red-200',
  High: 'bg-red-50 text-[#DC2626] border-red-200',
  Critical: 'bg-red-50 text-[#DC2626] border-red-200',
  OUT: 'bg-red-50 text-[#DC2626] border-red-200',

  Info: 'bg-blue-50 text-[#2563EB] border-blue-200',
  Scheduled: 'bg-blue-50 text-[#2563EB] border-blue-200',
  AI: 'bg-blue-50 text-[#2563EB] border-blue-200',
};

export function StatusBadge({ label, className = '' }) {
  const style = BADGE_STYLES[label] || 'bg-slate-100 text-[#64748B] border-[#E2E8F0]';
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border whitespace-nowrap ${style} ${className}`}
    >
      {label}
    </span>
  );
}
