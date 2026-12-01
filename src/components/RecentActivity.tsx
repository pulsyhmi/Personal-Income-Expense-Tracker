import React from 'react';
import { Transaction } from '../types';
import { Clock, ArrowDownLeft, ArrowUpRight, ArrowRight } from 'lucide-react';

interface RecentActivityProps {
  records: Transaction[];
  limit?: number;
  onViewAll?: () => void;
}

export const RecentActivity: React.FC<RecentActivityProps> = ({
  records,
  limit = 5,
  onViewAll
}) => {
  // Sort by date/timestamp descending and take the most recent items
  const sortedRecords = [...records]
    .sort((a, b) => {
      const dateA = new Date(a.timestamp || a.date).getTime();
      const dateB = new Date(b.timestamp || b.date).getTime();
      return dateB - dateA;
    })
    .slice(0, limit);

  const formatCurrency = (val: number) => {
    const formatted = Math.abs(val).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
    return `RM ${formatted}`;
  };

  const formatDisplayDate = (dateStr: string) => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

      if (dateStr === today) return 'Today';
      if (dateStr === yesterday) return 'Yesterday';

      const d = new Date(dateStr);
      return d.toLocaleDateString('en-MY', {
        month: 'short',
        day: 'numeric'
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-purple-50 text-purple-600">
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Recent Activity</h3>
            <p className="text-xs text-slate-500">Latest transactions logged to Google Sheet</p>
          </div>
        </div>

        {onViewAll && records.length > limit && (
          <button
            onClick={onViewAll}
            className="text-xs text-purple-700 hover:text-purple-800 font-medium flex items-center gap-1 hover:underline"
          >
            <span>View All ({records.length})</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {sortedRecords.length === 0 ? (
        <div className="text-center py-6 text-xs text-slate-400">
          No recent activity found. Record your first transaction above!
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {sortedRecords.map((item, index) => {
            const isExpense = item.type === 'Expense';
            return (
              <div
                key={item.id || `recent_${index}`}
                className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50/80 -mx-2 px-2 rounded-lg transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      isExpense
                        ? 'bg-rose-50 text-rose-600'
                        : 'bg-purple-50 text-purple-600'
                    }`}
                  >
                    {isExpense ? (
                      <ArrowDownLeft className="w-4 h-4" />
                    ) : (
                      <ArrowUpRight className="w-4 h-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <p className="text-xs font-semibold text-slate-900 truncate">
                        {item.category}
                      </p>
                      {item.tabungName && (
                        <span className="text-[10px] font-medium bg-purple-50 text-purple-700 border border-purple-200/60 px-1.5 py-0.2 rounded shrink-0">
                          🏺 {item.tabungName}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 truncate" title={item.note}>
                      {item.note ? item.note : item.type}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div
                    className={`text-xs font-bold font-mono tabular-nums ${
                      isExpense ? 'text-rose-600' : 'text-purple-600'
                    }`}
                  >
                    {isExpense ? '-' : '+'}
                    {formatCurrency(Number(item.amount) || 0)}
                  </div>
                  <span className="text-[10px] text-slate-400 font-medium">
                    {formatDisplayDate(item.date)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
