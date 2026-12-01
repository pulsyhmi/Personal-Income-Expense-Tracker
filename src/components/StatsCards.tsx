import React from 'react';
import { Transaction } from '../types';
import { TrendingUp, TrendingDown, Wallet, PieChart, Edit3 } from 'lucide-react';

interface StatsCardsProps {
  records: Transaction[];
  onEditNetBalance?: () => void;
}

export const StatsCards: React.FC<StatsCardsProps> = ({ records, onEditNetBalance }) => {
  const totals = records.reduce(
    (acc, item) => {
      const amt = Number(item.amount) || 0;
      if (item.type === 'Income') {
        acc.income += amt;
      } else {
        acc.expense += amt;
      }
      return acc;
    },
    { income: 0, expense: 0 }
  );

  const netBalance = totals.income - totals.expense;
  const savingsRate = totals.income > 0 ? Math.round(((totals.income - totals.expense) / totals.income) * 100) : 0;

  const formatCurrency = (val: number) => {
    const formatted = Math.abs(val).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
    return `RM ${formatted}`;
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Net Balance */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs relative group">
        <div className="flex items-center justify-between text-slate-500 mb-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Net Balance</span>
          <div className="flex items-center gap-1.5">
            {onEditNetBalance && (
              <button
                type="button"
                onClick={onEditNetBalance}
                className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold text-purple-700 hover:text-purple-900 bg-purple-50 hover:bg-purple-100 border border-purple-200/80 rounded-md transition-colors shadow-2xs"
                title="Edit / Calibrate Net Balance"
              >
                <Edit3 className="w-3 h-3" />
                <span>Edit</span>
              </button>
            )}
            <div className={`p-2 rounded-lg ${netBalance >= 0 ? 'bg-purple-50 text-purple-600' : 'bg-rose-50 text-rose-600'}`}>
              <Wallet className="w-4 h-4" />
            </div>
          </div>
        </div>
        <div className={`text-2xl font-bold font-mono tabular-nums tracking-tight ${netBalance >= 0 ? 'text-slate-900' : 'text-rose-600'}`}>
          {netBalance < 0 ? `-${formatCurrency(netBalance)}` : formatCurrency(netBalance)}
        </div>
        <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
          <span>{records.length} transactions recorded</span>
          {onEditNetBalance && (
            <button
              type="button"
              onClick={onEditNetBalance}
              className="text-[11px] text-purple-600 hover:text-purple-800 hover:underline font-medium"
            >
              Adjust balance
            </button>
          )}
        </div>
      </div>

      {/* Total Income */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
        <div className="flex items-center justify-between text-slate-500 mb-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Income</span>
          <div className="p-2 rounded-lg bg-purple-50 text-purple-600">
            <TrendingUp className="w-4 h-4" />
          </div>
        </div>
        <div className="text-2xl font-bold font-mono tabular-nums tracking-tight text-purple-600">
          +{formatCurrency(totals.income)}
        </div>
        <div className="mt-2 text-xs text-slate-500">
          <span>Incoming earnings & credits</span>
        </div>
      </div>

      {/* Total Expenses */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
        <div className="flex items-center justify-between text-slate-500 mb-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Expenses</span>
          <div className="p-2 rounded-lg bg-rose-50 text-rose-600">
            <TrendingDown className="w-4 h-4" />
          </div>
        </div>
        <div className="text-2xl font-bold font-mono tabular-nums tracking-tight text-rose-600">
          -{formatCurrency(totals.expense)}
        </div>
        <div className="mt-2 text-xs text-slate-500">
          <span>Outgoing spending & debits</span>
        </div>
      </div>

      {/* Savings Rate */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
        <div className="flex items-center justify-between text-slate-500 mb-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Savings Rate</span>
          <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
            <PieChart className="w-4 h-4" />
          </div>
        </div>
        <div className="text-2xl font-bold font-mono tabular-nums tracking-tight text-slate-900">
          {savingsRate}%
        </div>
        <div className="mt-2 text-xs text-slate-500">
          <span>{savingsRate >= 0 ? 'Retained of total income' : 'Deficit spending period'}</span>
        </div>
      </div>
    </div>
  );
};
