import React, { useState } from 'react';
import { Transaction } from '../types';
import { PieChart as PieChartComponent, PieChartItem } from './PieChart';
import { BarChart3, PieChart as PieChartIcon } from 'lucide-react';

interface AnalyticsChartsProps {
  records: Transaction[];
}

export const AnalyticsCharts: React.FC<AnalyticsChartsProps> = ({ records }) => {
  const [activeTab, setActiveTab] = useState<'categories' | 'comparison'>('categories');
  const [categoryType, setCategoryType] = useState<'Expense' | 'Income'>('Expense');

  const incomeTotal = records
    .filter((r) => r.type === 'Income')
    .reduce((sum, r) => sum + (Number(r.amount) || 0), 0);

  const expenseTotal = records
    .filter((r) => r.type === 'Expense')
    .reduce((sum, r) => sum + (Number(r.amount) || 0), 0);

  const grandTotal = incomeTotal + expenseTotal;
  const incomePercent = grandTotal > 0 ? (incomeTotal / grandTotal) * 100 : 50;
  const expensePercent = grandTotal > 0 ? (expenseTotal / grandTotal) * 100 : 50;

  // Category breakdown for selected categoryType (Expense or Income)
  const targetTotal = categoryType === 'Expense' ? expenseTotal : incomeTotal;
  const categoryMap: Record<string, number> = {};

  records
    .filter((r) => r.type === categoryType)
    .forEach((r) => {
      const cat = r.category || 'Other';
      categoryMap[cat] = (categoryMap[cat] || 0) + (Number(r.amount) || 0);
    });

  const sliceColors = [
    '#9333ea', // purple-600
    '#e11d48', // rose-600
    '#f59e0b', // amber-500
    '#0284c7', // sky-600
    '#10b981', // emerald-500
    '#ec4899', // pink-500
    '#6366f1', // indigo-500
    '#8b5cf6', // violet-500
    '#14b8a6', // teal-500
    '#64748b'  // slate-500
  ];

  const pieChartItems: PieChartItem[] = Object.entries(categoryMap)
    .sort((a, b) => b[1] - a[1])
    .map(([name, amount], index) => ({
      name,
      amount,
      percentage: targetTotal > 0 ? (amount / targetTotal) * 100 : 0,
      color: sliceColors[index % sliceColors.length]
    }));

  // Monthly aggregation
  const monthMap: Record<string, { income: number; expense: number }> = {};
  records.forEach((r) => {
    const monthKey = r.date ? r.date.substring(0, 7) : 'Unknown';
    if (!monthMap[monthKey]) {
      monthMap[monthKey] = { income: 0, expense: 0 };
    }
    const amt = Number(r.amount) || 0;
    if (r.type === 'Income') {
      monthMap[monthKey].income += amt;
    } else {
      monthMap[monthKey].expense += amt;
    }
  });

  const months = Object.keys(monthMap).sort();
  const maxMonthValue = Math.max(
    ...months.flatMap((m) => [monthMap[m].income, monthMap[m].expense]),
    100
  );

  const formatCurrency = (val: number) => {
    const formatted = Math.abs(val).toLocaleString('en-US', {
      maximumFractionDigits: 0
    });
    return `RM ${formatted}`;
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 mb-5 gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Financial Analytics Dashboard</h2>
          <p className="text-xs text-slate-500 mt-0.5">Visual charts of your income & expenses</p>
        </div>

        {/* Tab Controls */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0">
          <button
            onClick={() => setActiveTab('categories')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              activeTab === 'categories'
                ? 'bg-white text-purple-700 shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <PieChartIcon className="w-3.5 h-3.5 text-purple-600" />
            <span>Spending by Category</span>
          </button>

          <button
            onClick={() => setActiveTab('comparison')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              activeTab === 'comparison'
                ? 'bg-white text-slate-900 shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Income vs Expense</span>
          </button>
        </div>
      </div>

      {activeTab === 'categories' ? (
        <div className="space-y-6">
          {/* Sub-toggle: Expense spending vs Income sources */}
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h3 className="text-xs font-semibold text-slate-900 uppercase tracking-wider">
                {categoryType === 'Expense' ? 'Spending by Category (Pie Chart)' : 'Income Sources (Pie Chart)'}
              </h3>
              <p className="text-[11px] text-slate-500">
                Hover or click on slices to inspect category percentages
              </p>
            </div>

            <div className="flex items-center gap-1 p-0.5 bg-slate-100 rounded-md">
              <button
                onClick={() => setCategoryType('Expense')}
                className={`px-2.5 py-1 text-xs font-medium rounded transition-all ${
                  categoryType === 'Expense'
                    ? 'bg-white text-rose-600 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Expenses
              </button>
              <button
                onClick={() => setCategoryType('Income')}
                className={`px-2.5 py-1 text-xs font-medium rounded transition-all ${
                  categoryType === 'Income'
                    ? 'bg-white text-purple-700 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Income
              </button>
            </div>
          </div>

          {/* Pie Chart Component */}
          <PieChartComponent
            items={pieChartItems}
            totalAmount={targetTotal}
            currencyPrefix="RM"
            size={220}
          />
        </div>
      ) : (
        <div className="space-y-6">
          {/* Main Visual Proportion Bar */}
          <div>
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-semibold text-purple-700 flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-purple-600 inline-block" />
                Income ({incomePercent.toFixed(1)}%)
              </span>
              <span className="font-semibold text-rose-700 flex items-center gap-1.5">
                Expense ({expensePercent.toFixed(1)}%)
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" />
              </span>
            </div>

            <div className="w-full h-5 bg-slate-100 rounded-full overflow-hidden flex shadow-inner">
              <div
                style={{ width: `${incomePercent}%` }}
                className="bg-purple-600 h-full transition-all duration-500 hover:opacity-90"
                title={`Total Income: ${formatCurrency(incomeTotal)}`}
              />
              <div
                style={{ width: `${expensePercent}%` }}
                className="bg-rose-500 h-full transition-all duration-500 hover:opacity-90"
                title={`Total Expenses: ${formatCurrency(expenseTotal)}`}
              />
            </div>

            <div className="flex items-center justify-between text-xs font-mono tabular-nums mt-2 text-slate-600">
              <span>{formatCurrency(incomeTotal)}</span>
              <span>{formatCurrency(expenseTotal)}</span>
            </div>
          </div>

          {/* Monthly Trend Bars */}
          {months.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold text-slate-700 uppercase tracking-wider mb-3">
                Monthly Performance
              </h3>
              <div className="space-y-3">
                {months.map((m) => {
                  const mData = monthMap[m];
                  const incH = (mData.income / maxMonthValue) * 100;
                  const expH = (mData.expense / maxMonthValue) * 100;

                  return (
                    <div key={m} className="p-3 bg-slate-50 border border-slate-200/70 rounded-lg">
                      <div className="flex items-center justify-between text-xs font-medium text-slate-700 mb-2">
                        <span>{m}</span>
                        <span className="font-mono tabular-nums text-slate-500">
                          Net: <strong className={mData.income - mData.expense >= 0 ? 'text-purple-700' : 'text-rose-700'}>
                            {formatCurrency(mData.income - mData.expense)}
                          </strong>
                        </span>
                      </div>
                      
                      <div className="space-y-1.5">
                        {/* Income row */}
                        <div className="flex items-center gap-3 text-xs">
                          <span className="w-14 text-purple-700 font-medium shrink-0">In</span>
                          <div className="flex-1 bg-slate-200/80 rounded-full h-3 overflow-hidden">
                            <div
                              style={{ width: `${Math.max(incH, 1)}%` }}
                              className="bg-purple-600 h-full rounded-full transition-all duration-300"
                            />
                          </div>
                          <span className="w-20 text-right font-mono tabular-nums text-slate-700 shrink-0">
                            {formatCurrency(mData.income)}
                          </span>
                        </div>
                        {/* Expense row */}
                        <div className="flex items-center gap-3 text-xs">
                          <span className="w-14 text-rose-700 font-medium shrink-0">Out</span>
                          <div className="flex-1 bg-slate-200/80 rounded-full h-3 overflow-hidden">
                            <div
                              style={{ width: `${Math.max(expH, 1)}%` }}
                              className="bg-rose-500 h-full rounded-full transition-all duration-300"
                            />
                          </div>
                          <span className="w-20 text-right font-mono tabular-nums text-slate-700 shrink-0">
                            {formatCurrency(mData.expense)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
