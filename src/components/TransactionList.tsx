import React, { useState } from 'react';
import { Transaction, TransactionType } from '../types';
import { Search, ArrowDownLeft, ArrowUpRight, ListFilter, Calendar } from 'lucide-react';

interface TransactionListProps {
  records: Transaction[];
  onRefresh: () => void;
  isSyncing: boolean;
}

export const TransactionList: React.FC<TransactionListProps> = ({
  records,
  onRefresh,
  isSyncing
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'All' | TransactionType>('All');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');

  // Filter and search
  const filteredRecords = records.filter((r) => {
    const matchesType = filterType === 'All' || r.type === filterType;
    const term = searchTerm.toLowerCase();
    const matchesSearch =
      !searchTerm ||
      r.category.toLowerCase().includes(term) ||
      r.note.toLowerCase().includes(term) ||
      r.date.includes(term);
    return matchesType && matchesSearch;
  });

  // Sort by date/timestamp
  const sortedRecords = [...filteredRecords].sort((a, b) => {
    const dateA = new Date(a.date || a.timestamp).getTime();
    const dateB = new Date(b.date || b.timestamp).getTime();
    return sortOrder === 'desc' ? dateB - dateA : dateA - dateB;
  });

  const formatCurrency = (val: number) => {
    const formatted = Math.abs(val).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
    return `RM ${formatted}`;
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-slate-100 mb-5 gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold text-slate-900">Historical Records</h2>
            <span className="text-xs text-slate-500 font-mono tabular-nums">
              ({sortedRecords.length} / {records.length})
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">Synced live from Google Sheet “Data” tab</p>
        </div>

        {/* Search & Filter Bar */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Search box */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400">
              <Search className="w-3.5 h-3.5" />
            </div>
            <input
              type="text"
              placeholder="Search category, note, date..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 text-slate-900 w-48 sm:w-56"
            />
          </div>

          {/* Segmented Filter */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(['All', 'Expense', 'Income'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setFilterType(t)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                  filterType === t
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Date sort toggle */}
          <button
            onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
            className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            title="Toggle sort direction"
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>{sortOrder === 'desc' ? 'Newest' : 'Oldest'}</span>
          </button>
        </div>
      </div>

      {sortedRecords.length === 0 ? (
        <div className="text-center py-12 px-4">
          <ListFilter className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          <p className="text-sm font-medium text-slate-800">No transactions match your criteria</p>
          <p className="text-xs text-slate-500 mt-1">
            {searchTerm ? 'Try clearing your search term' : 'Log your first income or expense above!'}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                <th className="py-2.5 px-3">Date</th>
                <th className="py-2.5 px-3">Type</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3">Tabung / Fund</th>
                <th className="py-2.5 px-3">Note</th>
                <th className="py-2.5 px-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {sortedRecords.map((r, i) => {
                const isExpense = r.type === 'Expense';
                return (
                  <tr key={r.id || `row_${i}`} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-3 whitespace-nowrap font-mono tabular-nums text-slate-600">
                      {r.date}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 font-medium ${
                          isExpense ? 'text-rose-600' : 'text-purple-600'
                        }`}
                      >
                        {isExpense ? (
                          <ArrowDownLeft className="w-3.5 h-3.5" />
                        ) : (
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        )}
                        <span>{r.type}</span>
                      </span>
                    </td>
                    <td className="py-3 px-3 font-medium text-slate-900 whitespace-nowrap">
                      {r.category}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      {r.tabungName ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium bg-purple-50 text-purple-700 border border-purple-200/80 px-2 py-0.5 rounded-md">
                          🏺 {r.tabungName}
                        </span>
                      ) : (
                        <span className="text-[11px] text-slate-400 font-normal">
                          General Funds
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-slate-500 max-w-xs truncate" title={r.note}>
                      {r.note || '—'}
                    </td>
                    <td
                      className={`py-3 px-3 text-right whitespace-nowrap font-mono font-semibold tabular-nums ${
                        isExpense ? 'text-rose-600' : 'text-purple-600'
                      }`}
                    >
                      {isExpense ? '-' : '+'}
                      {formatCurrency(Number(r.amount) || 0)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
