import React, { useState, useEffect } from 'react';
import { AddTransactionPayload, CategorySettings, TransactionType, Tabung } from '../types';
import {
  PlusCircle,
  Tag,
  FileText,
  ArrowUpRight,
  ArrowDownLeft,
  CheckCircle2,
  FolderArchive,
  AlertTriangle,
  Info
} from 'lucide-react';

interface TransactionFormProps {
  categories: CategorySettings;
  tabungs: Tabung[];
  generalAmount: number;
  isSubmitting: boolean;
  onSubmit: (payload: AddTransactionPayload) => Promise<boolean>;
}

export const TransactionForm: React.FC<TransactionFormProps> = ({
  categories,
  tabungs,
  generalAmount,
  isSubmitting,
  onSubmit
}) => {
  const getTodayString = () => new Date().toISOString().split('T')[0];

  const [date, setDate] = useState<string>(getTodayString());
  const [type, setType] = useState<TransactionType>('Expense');
  const [category, setCategory] = useState<string>('');
  const [amount, setAmount] = useState<string>('');
  const [note, setNote] = useState<string>('');
  const [selectedTabungId, setSelectedTabungId] = useState<string>('');
  const [successNotice, setSuccessNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  // Active categories based on selected Type
  const currentCategoryList = type === 'Income' ? categories.income : categories.expense;

  // Selected Tabung object
  const selectedTabung = tabungs.find((t) => t.id === selectedTabungId);
  const numericAmount = parseFloat(amount) || 0;

  // Whenever type changes or category list loads, ensure selected category is valid
  useEffect(() => {
    if (currentCategoryList.length > 0) {
      if (!currentCategoryList.includes(category)) {
        setCategory(currentCategoryList[0]);
      }
    } else {
      setCategory('');
    }
  }, [type, categories]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorNotice(null);
    setSuccessNotice(null);

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setErrorNotice('Please enter a valid amount greater than 0.');
      return;
    }

    if (!category) {
      setErrorNotice('Please select a category.');
      return;
    }

    const payload: AddTransactionPayload = {
      date: date || getTodayString(),
      type,
      category,
      amount: parsedAmount,
      note: note.trim(),
      tabungId: selectedTabungId || undefined,
      tabungName: selectedTabung ? selectedTabung.name : undefined
    };

    const success = await onSubmit(payload);
    if (success) {
      let targetDeductionLabel = 'General Amount (Unallocated)';
      if (selectedTabung) {
        targetDeductionLabel = selectedTabung.name;
      }

      if (type === 'Expense') {
        setSuccessNotice(
          `Logged expense of RM ${parsedAmount.toFixed(2)} deducted strictly from ${targetDeductionLabel}!`
        );
      } else {
        setSuccessNotice(
          `Logged income of RM ${parsedAmount.toFixed(2)} added to ${targetDeductionLabel}!`
        );
      }

      setAmount('');
      setNote('');
      setSelectedTabungId('');
      // auto-clear success notice after 5 seconds
      setTimeout(() => setSuccessNotice(null), 5000);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-6 shadow-xs">
      <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-slate-100 mb-4 sm:mb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-purple-600 animate-pulse"></span>
            <h2 className="text-base font-semibold text-slate-900">Record New Transaction</h2>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">Saves directly to your Google Sheet Data tab</p>
        </div>
        <div className="p-1.5 sm:p-2 bg-purple-50 border border-purple-100 rounded-lg text-purple-700">
          <PlusCircle className="w-4 h-4 sm:w-5 sm:h-5" />
        </div>
      </div>

      {successNotice && (
        <div className="mb-4 p-3 bg-purple-50 border border-purple-200 rounded-lg flex items-center gap-2 text-xs text-purple-900 transition-all">
          <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" />
          <span>{successNotice}</span>
        </div>
      )}

      {errorNotice && (
        <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700">
          {errorNotice}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3.5 sm:space-y-4">
        {/* Transaction Type Segmented Switch */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="block text-[11px] sm:text-xs font-semibold text-slate-700 uppercase tracking-wider">
              Transaction Type
            </label>
            <span className="text-[11px] text-purple-700 font-medium">Selected: {type}</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setType('Expense')}
              className={`flex items-center justify-center gap-1.5 py-1.5 sm:py-2 px-3 rounded-md text-xs font-medium transition-all ${
                type === 'Expense'
                  ? 'bg-white text-rose-600 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ArrowDownLeft className="w-3.5 h-3.5 text-rose-500" />
              <span>Expense</span>
            </button>
            <button
              type="button"
              onClick={() => setType('Income')}
              className={`flex items-center justify-center gap-1.5 py-1.5 sm:py-2 px-3 rounded-md text-xs font-medium transition-all ${
                type === 'Income'
                  ? 'bg-white text-purple-700 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ArrowUpRight className="w-3.5 h-3.5 text-purple-600" />
              <span>Income</span>
            </button>
          </div>
        </div>

        {/* Date and Amount Row (side-by-side even on mobile) */}
        <div className="grid grid-cols-2 gap-2 sm:gap-4">
          {/* Date */}
          <div>
            <label className="block text-[11px] sm:text-xs font-semibold text-slate-700 mb-1 uppercase tracking-wider">
              Date
            </label>
            <div className="relative">
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-2.5 sm:px-3 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 text-slate-900"
              />
            </div>
          </div>

          {/* Amount */}
          <div>
            <label className="block text-[11px] sm:text-xs font-semibold text-slate-700 mb-1 uppercase tracking-wider">
              Amount (RM)
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400">
                <span className="text-xs font-bold text-slate-500 font-mono">RM</span>
              </div>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full pl-9 pr-2.5 sm:pr-3 py-2 text-xs sm:text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 text-slate-900 font-semibold"
              />
            </div>
          </div>
        </div>

        {/* Category Dropdown */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="block text-[11px] sm:text-xs font-semibold text-slate-700 uppercase tracking-wider">
              Category ({type})
            </label>
            <span className="text-[10px] sm:text-[11px] text-slate-500">
              {currentCategoryList.length} from Settings
            </span>
          </div>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-2.5 sm:pl-3 flex items-center pointer-events-none text-slate-400">
              <Tag className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
              className="w-full pl-8 sm:pl-9 pr-8 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 text-slate-900 appearance-none cursor-pointer"
            >
              {currentCategoryList.length === 0 ? (
                <option value="">No categories found</option>
              ) : (
                currentCategoryList.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))
              )}
            </select>
            <div className="absolute inset-y-0 right-0 pr-2.5 sm:pr-3 flex items-center pointer-events-none text-slate-400">
              <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 20 20">
                <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
              </svg>
            </div>
          </div>
        </div>

        {/* Tabung Selection Section (Budget Envelopes / Jars) */}
        <div className="bg-slate-50/80 border border-slate-200/90 rounded-xl p-3 sm:p-3.5 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <FolderArchive className="w-3.5 h-3.5 text-purple-600" />
              <label
                htmlFor="tabungSelect"
                className="block text-[11px] sm:text-xs font-semibold text-slate-800 uppercase tracking-wider"
              >
                {type === 'Expense' ? 'Deduct From Tabung (Optional)' : 'Allocate To Tabung (Optional)'}
              </label>
            </div>
            <span className="text-[10px] sm:text-[11px] font-mono font-medium text-slate-600">
              {selectedTabung
                ? `Jar: RM ${selectedTabung.currentBalance.toFixed(2)}`
                : `General (Unallocated): ${generalAmount < 0 ? '-' : ''}RM ${Math.abs(generalAmount).toFixed(2)}`}
            </span>
          </div>

          <div className="relative">
            <select
              id="tabungSelect"
              value={selectedTabungId}
              onChange={(e) => setSelectedTabungId(e.target.value)}
              className="w-full pl-3 pr-8 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 text-slate-900 appearance-none cursor-pointer font-medium"
            >
              <option value="">
                — Unallocated / General Amount ({type === 'Expense' ? 'Bypass Tabung' : 'Default'}) —
              </option>
              {tabungs.map((t) => (
                <option key={t.id} value={t.id}>
                  🏺 {t.name} (RM {t.currentBalance.toFixed(2)})
                </option>
              ))}
            </select>
            <div className="absolute inset-y-0 right-0 pr-2.5 sm:pr-3 flex items-center pointer-events-none text-slate-400">
              <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 20 20">
                <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
              </svg>
            </div>
          </div>

          {/* Real-time Conditional Logic Feedback */}
          {type === 'Expense' ? (
            selectedTabung ? (
              <div className="text-[11px] flex flex-wrap items-center justify-between gap-1 pt-0.5">
                <span className="text-purple-700 flex items-center gap-1 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-600"></span>
                  Deducts strictly from: <strong>{selectedTabung.name}</strong>
                </span>
                {numericAmount > selectedTabung.currentBalance ? (
                  <span className="text-amber-600 font-semibold flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3 text-amber-500" />
                    Deficit: RM {(numericAmount - selectedTabung.currentBalance).toFixed(2)}
                  </span>
                ) : (
                  <span className="text-emerald-700 font-medium">
                    Remaining in jar: RM{' '}
                    {(selectedTabung.currentBalance - (numericAmount || 0)).toFixed(2)}
                  </span>
                )}
              </div>
            ) : (
              <div className="text-[11px] text-slate-500 flex items-center gap-1 pt-0.5">
                <Info className="w-3 h-3 text-slate-400 shrink-0" />
                <span>
                  No Tabung selected. Deducts strictly from unallocated{' '}
                  <strong className="text-slate-700">General Amount (RM {generalAmount.toFixed(2)})</strong>.
                </span>
              </div>
            )
          ) : selectedTabung ? (
            <div className="text-[11px] text-purple-700 font-medium pt-0.5">
              Deposits directly into <strong>{selectedTabung.name}</strong> (New balance: RM{' '}
              {(selectedTabung.currentBalance + (numericAmount || 0)).toFixed(2)})
            </div>
          ) : (
            <div className="text-[11px] text-slate-500 flex items-center gap-1 pt-0.5">
              <Info className="w-3 h-3 text-slate-400 shrink-0" />
              <span>
                Deposits into unallocated{' '}
                <strong className="text-slate-700">General Amount</strong> (RM {generalAmount.toFixed(2)}).
              </span>
            </div>
          )}
        </div>

        {/* Note / Description */}
        <div>
          <label className="block text-[11px] sm:text-xs font-semibold text-slate-700 mb-1 uppercase tracking-wider">
            Note / Description
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-2.5 sm:pl-3 flex items-center pointer-events-none text-slate-400">
              <FileText className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
            <input
              type="text"
              placeholder="e.g. Lunch with team, Groceries, Freelance fee"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full pl-8 sm:pl-9 pr-2.5 sm:pr-3 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 text-slate-900"
            />
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className={`w-full py-2.5 sm:py-3 px-4 rounded-lg font-medium text-xs sm:text-sm text-white transition-all shadow-xs flex items-center justify-center gap-2 ${
            type === 'Expense'
              ? 'bg-slate-900 hover:bg-slate-800 active:scale-[0.99]'
              : 'bg-purple-600 hover:bg-purple-700 active:scale-[0.99]'
          } disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          {isSubmitting ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Saving to Google Sheet...</span>
            </>
          ) : (
            <>
              <PlusCircle className="w-4 h-4" />
              <span>Save {type} to Google Sheet</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
};
