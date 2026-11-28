import React from 'react';
import { AlertTriangle, Inbox, Loader2 } from 'lucide-react';
import { Button } from './Button';

export function EmptyState({ icon: Icon = Inbox, title, description, actionLabel, onAction }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-4 bg-white border border-dashed border-[#E2E8F0] rounded-xl">
      <div className="w-12 h-12 rounded-full bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center text-[#64748B] mb-3">
        <Icon className="w-6 h-6" aria-hidden="true" />
      </div>
      <h3 className="text-sm font-semibold text-[#0F172A]">{title}</h3>
      <p className="text-xs text-[#64748B] mt-1 max-w-sm">{description}</p>
      {actionLabel && onAction && (
        <Button variant="secondary" size="sm" className="mt-4" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

export function LoadingState({ message = 'Loading business data...' }) {
  return (
    <div className="flex items-center justify-center gap-2.5 py-12 text-sm text-[#64748B]">
      <Loader2 className="w-5 h-5 animate-spin text-[#2563EB]" />
      <span>{message}</span>
    </div>
  );
}

export function ErrorState({ title = 'Something went wrong', message, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-10 px-4 bg-red-50/50 border border-red-200 rounded-xl">
      <AlertTriangle className="w-6 h-6 text-[#DC2626] mb-2" />
      <h3 className="text-sm font-semibold text-[#0F172A]">{title}</h3>
      {message && <p className="text-xs text-[#64748B] mt-1 max-w-md">{message}</p>}
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-4" onClick={onRetry}>
          Try Again
        </Button>
      )}
    </div>
  );
}
