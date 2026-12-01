import React, { useState, useEffect } from 'react';
import { X, Wallet, ArrowUpRight, ArrowDownLeft, Check, Sparkles, Scale, AlertCircle } from 'lucide-react';
import { Tabung } from '../types';

interface EditNetBalanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentNetBalance: number;
  tabungs: Tabung[];
  generalAmount: number;
  onAdjustNetBalance: (targetBalance: number, note: string, date: string) => Promise<boolean>;
  isSubmitting?: boolean;
}

const COMMON_REASONS = [
  'Bank Account Reconciliation',
  'Opening / Starting Balance',
  'Physical Cash Audit Correction',
  'Salary / Earnings Calibration',
  'Miscellaneous Balance Adjustment'
];

export const EditNetBalanceModal: React.FC<EditNetBalanceModalProps> = ({
  isOpen,
  onClose,
  currentNetBalance,
  tabungs,
  generalAmount,
  onAdjustNetBalance,
  isSubmitting = false
}) => {
  const [targetBalanceStr, setTargetBalanceStr] = useState<string>('');
  const [selectedReason, setSelectedReason] = useState<string>(COMMON_REASONS[0]);
  const [customNote, setCustomNote] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Sync initial state when modal opens
  useEffect(() => {
    if (isOpen) {
      setTargetBalanceStr(currentNetBalance.toFixed(2));
      setSelectedReason(COMMON_REASONS[0]);
      setCustomNote('');
      setSelectedDate(new Date().toISOString().split('T')[0]);
      setErrorMsg(null);
    }
  }, [isOpen, currentNetBalance]);

  if (!isOpen) return null;

  const targetNum = parseFloat(targetBalanceStr);
  const isValidNum = !isNaN(targetNum);
  const diff = isValidNum ? Number((targetNum - currentNetBalance).toFixed(2)) : 0;
  const isIncrease = diff > 0;
  const isDecrease = diff < 0;
  const isZeroDiff = Math.abs(diff) < 0.001;

  const totalTabungs = tabungs.reduce((s, t) => s + (Number(t.currentBalance) || 0), 0);
  const projectedGeneralAmount = isValidNum ? Number((targetNum - totalTabungs).toFixed(2)) : generalAmount;

  const formatCurrency = (val: number) => {
    return Math.abs(val).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  const handleQuickAdjust = (delta: number) => {
    const base = isValidNum ? targetNum : currentNetBalance;
    const nextVal = Math.max(0, Number((base + delta).toFixed(2)));
    setTargetBalanceStr(nextVal.toFixed(2));
  };

  const handleRoundTo100 = () => {
    const base = isValidNum ? targetNum : currentNetBalance;
    const rounded = Math.round(base / 100) * 100;
    setTargetBalanceStr(rounded.toFixed(2));
  };

  const handleRoundTo1000 = () => {
    const base = isValidNum ? targetNum : currentNetBalance;
    const rounded = Math.round(base / 1000) * 1000;
    setTargetBalanceStr(rounded.toFixed(2));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!isValidNum) {
      setErrorMsg('Please enter a valid numeric amount.');
      return;
    }

    if (isZeroDiff) {
      setErrorMsg('Target balance is identical to the current Net Balance.');
      return;
    }

    const finalNote = customNote.trim()
      ? `${selectedReason}: ${customNote.trim()}`
      : selectedReason;

    const success = await onAdjustNetBalance(targetNum, finalNote, selectedDate);
    if (success) {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto border border-slate-200"
        role="dialog"
        aria-modal="true"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-purple-100 text-purple-700 rounded-xl">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Edit Net Balance</h3>
              <p className="text-xs text-slate-500">Calibrate your total funds to match your bank or cash account</p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5">
          {/* Current State Summary Banner */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 grid grid-cols-2 gap-3 text-xs">
            <div>
              <span className="text-slate-500 block text-[11px] uppercase tracking-wider font-semibold">Current Net Balance</span>
              <span className="text-base font-bold font-mono text-slate-900">
                RM {formatCurrency(currentNetBalance)}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block text-[11px] uppercase tracking-wider font-semibold">Allocated in Tabungs</span>
              <span className="text-base font-bold font-mono text-purple-700">
                RM {formatCurrency(totalTabungs)}
              </span>
            </div>
          </div>

          {/* New Desired Net Balance Input */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider">
              New Desired Net Balance (RM)
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-sm font-bold text-slate-400 font-mono">
                RM
              </span>
              <input
                type="number"
                step="0.01"
                required
                value={targetBalanceStr}
                onChange={(e) => setTargetBalanceStr(e.target.value)}
                placeholder="0.00"
                className="w-full pl-12 pr-4 py-3 text-lg font-bold font-mono text-slate-900 bg-white border-2 border-purple-200 rounded-xl focus:outline-hidden focus:border-purple-600 focus:ring-4 focus:ring-purple-500/10 transition-all placeholder:text-slate-300"
                autoFocus
              />
            </div>

            {/* Quick Adjustment Chips */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1.5">
              <span className="text-[11px] text-slate-500 mr-1 font-medium">Quick helpers:</span>
              <button
                type="button"
                onClick={() => handleQuickAdjust(100)}
                className="px-2 py-0.5 text-[11px] font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md transition-colors"
              >
                +RM 100
              </button>
              <button
                type="button"
                onClick={() => handleQuickAdjust(500)}
                className="px-2 py-0.5 text-[11px] font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md transition-colors"
              >
                +RM 500
              </button>
              <button
                type="button"
                onClick={() => handleQuickAdjust(1000)}
                className="px-2 py-0.5 text-[11px] font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md transition-colors"
              >
                +RM 1,000
              </button>
              <button
                type="button"
                onClick={() => handleQuickAdjust(-100)}
                className="px-2 py-0.5 text-[11px] font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md transition-colors"
              >
                -RM 100
              </button>
              <button
                type="button"
                onClick={handleRoundTo100}
                className="px-2 py-0.5 text-[11px] font-semibold bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-md transition-colors"
              >
                Nearest RM 100
              </button>
              <button
                type="button"
                onClick={handleRoundTo1000}
                className="px-2 py-0.5 text-[11px] font-semibold bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-md transition-colors"
              >
                Nearest RM 1,000
              </button>
            </div>
          </div>

          {/* Live Calculation & Ledger Impact Preview */}
          <div className="rounded-xl border p-4 space-y-2.5 transition-colors bg-slate-50/70 border-slate-200">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700">Calculated Adjustment</span>
              {isZeroDiff ? (
                <span className="font-mono text-slate-500 font-bold">RM 0.00 (No change)</span>
              ) : isIncrease ? (
                <span className="inline-flex items-center gap-1 font-mono font-bold text-purple-700 bg-purple-100/80 px-2.5 py-0.5 rounded-full">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  +{formatCurrency(diff)} (Income)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 font-mono font-bold text-rose-700 bg-rose-100/80 px-2.5 py-0.5 rounded-full">
                  <ArrowDownLeft className="w-3.5 h-3.5" />
                  -{formatCurrency(diff)} (Expense)
                </span>
              )}
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              {isZeroDiff ? (
                'The entered amount is identical to your current balance.'
              ) : isIncrease ? (
                <>
                  An <strong className="text-purple-700 font-semibold">Income</strong> transaction of <strong className="font-mono text-slate-900">RM {formatCurrency(diff)}</strong> will be recorded to your Google Sheet ledger.
                </>
              ) : (
                <>
                  An <strong className="text-rose-700 font-semibold">Expense</strong> adjustment transaction of <strong className="font-mono text-slate-900">RM {formatCurrency(diff)}</strong> will be recorded to reconcile the balance.
                </>
              )}
            </p>

            <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between text-[11px]">
              <span className="text-slate-500">Unallocated General Amount Result:</span>
              <span className={`font-mono font-bold ${projectedGeneralAmount < 0 ? 'text-rose-600' : 'text-slate-900'}`}>
                {projectedGeneralAmount < 0 ? '-' : ''}RM {formatCurrency(projectedGeneralAmount)}
              </span>
            </div>
          </div>

          {/* Reason & Category Setting */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
              Adjustment Reason
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {COMMON_REASONS.map((reason) => (
                <button
                  type="button"
                  key={reason}
                  onClick={() => setSelectedReason(reason)}
                  className={`text-left px-2.5 py-2 text-xs rounded-lg border transition-all ${
                    selectedReason === reason
                      ? 'border-purple-600 bg-purple-50 text-purple-900 font-medium'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span>{reason}</span>
                    {selectedReason === reason && <Check className="w-3.5 h-3.5 text-purple-600 shrink-0" />}
                  </div>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
              <div className="sm:col-span-2">
                <input
                  type="text"
                  placeholder="Optional detail or note (e.g. Maybank account check)"
                  value={customNote}
                  onChange={(e) => setCustomNote(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:border-purple-600 focus:ring-1 focus:ring-purple-600"
                />
              </div>
              <div>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:border-purple-600 focus:ring-1 focus:ring-purple-600"
                />
              </div>
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || isZeroDiff || !isValidNum}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-purple-600 hover:bg-purple-700 rounded-xl transition-colors shadow-xs disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Recording to Sheet...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Update Net Balance to RM {isValidNum ? formatCurrency(targetNum) : '0.00'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
