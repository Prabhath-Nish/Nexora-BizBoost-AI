import React from 'react';

const VARIANTS = {
  primary: 'bg-[#1D7AFC] text-white hover:bg-[#1565D8] border border-transparent shadow-sm',
  secondary: 'bg-[#0F172A] text-white hover:bg-[#1E293B] border border-transparent shadow-sm',
  outline: 'bg-white text-[#0F172A] border border-[#E2E8F0] hover:bg-[#F8FAFC] shadow-2xs',
  ghost: 'bg-transparent text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] border border-transparent',
  danger: 'bg-[#DC2626] text-white hover:bg-[#b91c1c] border border-transparent shadow-sm',
  success: 'bg-[#16A34A] text-white hover:bg-[#15803d] border border-transparent shadow-sm',
};

const SIZES = {
  sm: 'h-9 px-3.5 text-xs rounded-full gap-1.5',
  md: 'min-h-[42px] px-5 py-2 text-sm rounded-full gap-2',
  lg: 'min-h-[46px] px-6 py-2.5 text-sm rounded-full gap-2',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  disabled = false,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center font-medium transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed ${VARIANTS[variant] || VARIANTS.primary} ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
