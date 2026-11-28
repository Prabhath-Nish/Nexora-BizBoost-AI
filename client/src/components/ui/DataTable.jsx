import React from 'react';

export function DataTable({ columns, data, keyField = 'id', emptyState, mobileRender }) {
  if (!data || data.length === 0) {
    return emptyState || null;
  }

  return (
    <div className="bg-white border border-[#E2E8F0] rounded-xl shadow-xs overflow-hidden">
      {/* Desktop / Tablet Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC]">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#64748B] whitespace-nowrap ${
                    col.align === 'right' ? 'text-right' : 'text-left'
                  }`}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {data.map((row) => (
              <tr
                key={row[keyField]}
                className="hover:bg-[#F8FAFC]/80 transition-colors"
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`px-4 py-3.5 text-sm text-[#0F172A] ${
                      col.align === 'right' ? 'text-right tabular-nums' : 'text-left'
                    }`}
                  >
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Card List (375px safe, zero horizontal overflow) */}
      <div className="md:hidden divide-y divide-[#E2E8F0]">
        {data.map((row) =>
          mobileRender ? (
            <div key={row[keyField]} className="p-4">
              {mobileRender(row)}
            </div>
          ) : (
            <div key={row[keyField]} className="p-4 space-y-2">
              {columns.map((col) => (
                <div key={col.key} className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-xs font-medium text-[#64748B]">{col.header}</span>
                  <span className="text-right text-[#0F172A] font-medium">
                    {col.render ? col.render(row) : row[col.key]}
                  </span>
                </div>
              ))}
            </div>
          )
        )}
      </div>
    </div>
  );
}
