import React from 'react';

const TONE_MAP = {
  navy: 'bg-[#EFF6FF] text-[#1D7AFC]',
  blue: 'bg-[#EFF6FF] text-[#1D7AFC]',
  green: 'bg-emerald-50 text-[#16A34A]',
  orange: 'bg-amber-50 text-[#F59E0B]',
  red: 'bg-red-50 text-[#DC2626]',
};

export function SummaryCard({ title, value, subtitle, icon: Icon, tone = 'blue', onClick }) {
  const Wrapper = onClick ? 'button' : 'div';
  return (
    <Wrapper
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`w-full text-left bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] transition-all duration-150 ${
        onClick ? 'hover:border-[#1D7AFC]/40 hover:shadow-md cursor-pointer' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[#64748B] truncate">{title}</p>
          <p className="mt-2 text-2xl font-bold text-[#0F172A] tabular-nums tracking-tight truncate">
            {value}
          </p>
          {subtitle && (
            <p className="mt-1 text-xs text-[#64748B] truncate">{subtitle}</p>
          )}
        </div>
        {Icon && (
          <div
            className={`shrink-0 w-10 h-10 rounded-xl flex items-center justify-center ${
              TONE_MAP[tone] || TONE_MAP.blue
            }`}
          >
            <Icon className="w-5 h-5" aria-hidden="true" />
          </div>
        )}
      </div>
    </Wrapper>
  );
}
