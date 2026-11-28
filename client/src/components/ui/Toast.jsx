import React from 'react';
import { CheckCircle2, X } from 'lucide-react';

export function Toast({ message, onDismiss }) {
  if (!message) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 bg-[#172554] text-white text-sm font-medium px-4 py-3 rounded-xl shadow-lg border border-white/10"
    >
      <CheckCircle2 className="w-4 h-4 text-[#4ade80] shrink-0" />
      <span>{message}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="ml-1 text-white/70 hover:text-white"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
