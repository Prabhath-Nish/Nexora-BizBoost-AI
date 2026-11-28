import React from 'react';
import { BrainCircuit, ArrowRight, RefreshCw } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { StatusBadge } from '../components/ui/StatusBadge';

export function AdvisorPage({ recommendations, onRefresh, onNavigate }) {
  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-[#1D7AFC] to-[#38BDF8] text-white rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/20 text-xs font-medium text-white">
            <BrainCircuit className="w-3.5 h-3.5" />
            AI Business Advisor
          </div>
          <h2 className="text-xl font-bold tracking-tight">What Needs Your Attention</h2>
          <p className="text-sm text-blue-50">
            Simple, practical next steps based on your shop&apos;s real numbers.
          </p>
        </div>

        <Button
          variant="outline"
          onClick={onRefresh}
          className="shrink-0 bg-white text-[#0F172A] border-transparent hover:bg-blue-50"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {recommendations.map((rec) => (
          <div
            key={rec.id}
            className="bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] flex flex-col justify-between gap-4"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#1D7AFC]">
                  {rec.category}
                </span>
                <StatusBadge label={rec.priority} />
              </div>
              <h3 className="text-base font-semibold text-[#0F172A]">{rec.title}</h3>
              <p className="text-xs text-[#64748B]">{rec.supportingData}</p>
            </div>

            <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between gap-3">
              <span className="text-xs font-medium text-[#0F172A] truncate">
                {rec.suggestedAction}
              </span>
              <Button
                variant="outline"
                size="sm"
                className="shrink-0"
                onClick={() => onNavigate(rec.targetPage)}
              >
                Go <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
