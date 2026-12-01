import React, { useState } from 'react';
import { Tabung } from '../types';
import {
  FolderArchive,
  PlusCircle,
  ArrowRightLeft,
  Trash2,
  TrendingUp,
  Wallet,
  Coins,
  CheckCircle2,
  AlertCircle,
  X,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Edit3
} from 'lucide-react';

interface TabungManagerProps {
  tabungs: Tabung[];
  generalAmount: number;
  netBalance?: number;
  onEditNetBalance?: () => void;
  onCreateTabung: (data: {
    name: string;
    initialAllocation: number;
    color?: string;
    deductFromGeneral?: boolean;
  }) => void;
  onDeleteTabung: (tabungId: string, returnToGeneral: boolean) => void;
  onTransferFunds: (fromId: string, toId: string, amount: number) => { success: boolean; message?: string };
  onTopUpGeneral: (amount: number) => void;
  onTopUpTabung: (tabungId: string, amount: number, deductFromGeneral: boolean) => void;
}

const PRESET_SUGGESTIONS = [
  'Tabung Makan Bulanan',
  'Tabung Dating & Leisure',
  'Tabung Kecemasan',
  'Tabung Petrol & Kereta',
  'Tabung Percutian & Holiday',
  'Tabung Gadget & Tech',
  'Tabung Rumah & Sewa'
];

const COLOR_OPTIONS = [
  { id: 'purple', label: 'Purple', bg: 'bg-purple-500', border: 'border-purple-200', text: 'text-purple-700', badge: 'bg-purple-50' },
  { id: 'amber', label: 'Amber', bg: 'bg-amber-500', border: 'border-amber-200', text: 'text-amber-700', badge: 'bg-amber-50' },
  { id: 'rose', label: 'Rose', bg: 'bg-rose-500', border: 'border-rose-200', text: 'text-rose-700', badge: 'bg-rose-50' },
  { id: 'emerald', label: 'Emerald', bg: 'bg-emerald-500', border: 'border-emerald-200', text: 'text-emerald-700', badge: 'bg-emerald-50' },
  { id: 'blue', label: 'Blue', bg: 'bg-blue-500', border: 'border-blue-200', text: 'text-blue-700', badge: 'bg-blue-50' },
  { id: 'indigo', label: 'Indigo', bg: 'bg-indigo-500', border: 'border-indigo-200', text: 'text-indigo-700', badge: 'bg-indigo-50' }
];

export const TabungManager: React.FC<TabungManagerProps> = ({
  tabungs,
  generalAmount,
  netBalance,
  onEditNetBalance,
  onCreateTabung,
  onDeleteTabung,
  onTransferFunds,
  onTopUpGeneral,
  onTopUpTabung
}) => {
  // Creation Form State
  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);
  const [name, setName] = useState<string>('');
  const [initialAllocation, setInitialAllocation] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('purple');
  const [deductFromGeneral, setDeductFromGeneral] = useState<boolean>(true);
  const [feedbackNotice, setFeedbackNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Transfer Modal State
  const [isTransferModalOpen, setIsTransferModalOpen] = useState<boolean>(false);
  const [transferFrom, setTransferFrom] = useState<string>('general');
  const [transferTo, setTransferTo] = useState<string>(tabungs[0]?.id || 'general');
  const [transferAmount, setTransferAmount] = useState<string>('');
  const [transferError, setTransferError] = useState<string | null>(null);

  // Top Up Modal State
  const [topUpTarget, setTopUpTarget] = useState<'general' | Tabung | null>(null);
  const [topUpAmount, setTopUpAmount] = useState<string>('');
  const [topUpFromGeneral, setTopUpFromGeneral] = useState<boolean>(true);

  // Delete Confirmation Modal State
  const [tabungToDelete, setTabungToDelete] = useState<Tabung | null>(null);
  const [returnToGeneralOnDelete, setReturnToGeneralOnDelete] = useState<boolean>(true);

  const totalTabungsBalance = tabungs.reduce((sum, t) => sum + (Number(t.currentBalance) || 0), 0);
  const effectiveNetBalance = netBalance !== undefined ? netBalance : Number((generalAmount + totalTabungsBalance).toFixed(2));
  const totalCombinedFunds = effectiveNetBalance;

  const formatCurrency = (val: number) => {
    const formatted = Math.abs(val).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
    return `RM ${formatted}`;
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedbackNotice(null);

    const trimmedName = name.trim();
    if (!trimmedName) {
      setFeedbackNotice({ type: 'error', message: 'Please provide a name for your Tabung.' });
      return;
    }

    const allocation = parseFloat(initialAllocation) || 0;
    if (allocation < 0) {
      setFeedbackNotice({ type: 'error', message: 'Initial allocation cannot be negative.' });
      return;
    }

    if (deductFromGeneral && allocation > generalAmount) {
      setFeedbackNotice({
        type: 'error',
        message: `Allocation (RM ${allocation.toFixed(2)}) exceeds available General Amount (RM ${generalAmount.toFixed(2)}). Uncheck deduction or reduce amount.`
      });
      return;
    }

    onCreateTabung({
      name: trimmedName,
      initialAllocation: allocation,
      color: selectedColor,
      deductFromGeneral
    });

    setFeedbackNotice({
      type: 'success',
      message: `Created "${trimmedName}" with initial allocation of RM ${allocation.toFixed(2)}!`
    });

    setName('');
    setInitialAllocation('');
    setIsFormOpen(false);

    setTimeout(() => setFeedbackNotice(null), 4000);
  };

  const handleExecuteTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    setTransferError(null);

    const amt = parseFloat(transferAmount);
    if (isNaN(amt) || amt <= 0) {
      setTransferError('Please enter a valid transfer amount greater than 0.');
      return;
    }

    if (transferFrom === transferTo) {
      setTransferError('Source and destination cannot be identical.');
      return;
    }

    // Check balance
    const sourceBalance = transferFrom === 'general'
      ? generalAmount
      : (tabungs.find((t) => t.id === transferFrom)?.currentBalance || 0);

    if (amt > sourceBalance) {
      setTransferError(`Insufficient funds in source (Available: RM ${sourceBalance.toFixed(2)}).`);
      return;
    }

    const res = onTransferFunds(transferFrom, transferTo, amt);
    if (res.success) {
      setIsTransferModalOpen(false);
      setTransferAmount('');
      setFeedbackNotice({
        type: 'success',
        message: `Successfully transferred RM ${amt.toFixed(2)}!`
      });
      setTimeout(() => setFeedbackNotice(null), 4000);
    } else {
      setTransferError(res.message || 'Transfer failed.');
    }
  };

  const handleExecuteTopUp = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(topUpAmount);
    if (isNaN(amt) || amt <= 0) return;

    if (topUpTarget === 'general') {
      onTopUpGeneral(amt);
      setFeedbackNotice({
        type: 'success',
        message: `Added RM ${amt.toFixed(2)} to General Amount!`
      });
    } else if (topUpTarget) {
      if (topUpFromGeneral && amt > generalAmount) {
        alert(`Insufficient General Amount (Available: RM ${generalAmount.toFixed(2)}).`);
        return;
      }
      onTopUpTabung(topUpTarget.id, amt, topUpFromGeneral);
      setFeedbackNotice({
        type: 'success',
        message: `Topped up RM ${amt.toFixed(2)} into ${topUpTarget.name}!`
      });
    }

    setTopUpTarget(null);
    setTopUpAmount('');
    setTimeout(() => setFeedbackNotice(null), 4000);
  };

  const handleConfirmDelete = () => {
    if (!tabungToDelete) return;
    onDeleteTabung(tabungToDelete.id, returnToGeneralOnDelete);
    setFeedbackNotice({
      type: 'success',
      message: `Deleted "${tabungToDelete.name}". ${
        returnToGeneralOnDelete && tabungToDelete.currentBalance > 0
          ? `RM ${tabungToDelete.currentBalance.toFixed(2)} returned to General Amount.`
          : ''
      }`
    });
    setTabungToDelete(null);
    setTimeout(() => setFeedbackNotice(null), 4000);
  };

  const getColorTheme = (colorId?: string) => {
    return COLOR_OPTIONS.find((c) => c.id === colorId) || COLOR_OPTIONS[0];
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Overview */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-purple-100 text-purple-700 rounded-lg">
                <FolderArchive className="w-4 h-4" />
              </span>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                Tabung (Budget Envelopes & Jars)
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Separate your money into designated jars. Expenses can deduct strictly from a selected jar or unallocated general funds.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsTransferModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            >
              <ArrowRightLeft className="w-3.5 h-3.5 text-slate-600" />
              <span>Transfer</span>
            </button>
            <button
              type="button"
              onClick={() => setIsFormOpen(!isFormOpen)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors shadow-xs"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>{isFormOpen ? 'Close Form' : 'New Tabung'}</span>
            </button>
          </div>
        </div>

        {feedbackNotice && (
          <div
            className={`mt-4 p-3 rounded-lg text-xs flex items-center gap-2 transition-all ${
              feedbackNotice.type === 'success'
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : 'bg-rose-50 text-rose-800 border border-rose-200'
            }`}
          >
            {feedbackNotice.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span>{feedbackNotice.message}</span>
          </div>
        )}

        {/* Dashboard / Summary: General Amount vs Active Tabungs */}
        <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Card 1: Distinct General Amount (Unallocated Money) */}
          <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-xl p-4 sm:p-5 shadow-sm relative overflow-hidden">
            <div className="flex items-center justify-between text-slate-300 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <Coins className="w-4 h-4 text-amber-400" />
                General Amount (Unallocated)
              </span>
              <button
                type="button"
                onClick={() => {
                  setTopUpTarget('general');
                  setTopUpAmount('');
                }}
                className="text-[11px] font-medium bg-white/10 hover:bg-white/20 text-white px-2 py-0.5 rounded-md transition-colors"
              >
                + Top Up
              </button>
            </div>
            <div className={`text-2xl sm:text-3xl font-bold font-mono tracking-tight ${generalAmount < 0 ? 'text-rose-400' : 'text-white'}`}>
              {generalAmount < 0 ? `-${formatCurrency(generalAmount)}` : formatCurrency(generalAmount)}
            </div>
            <div className="mt-2 text-[11px] text-slate-300/90 leading-relaxed space-y-0.5">
              <p>
                Strictly follows <strong className="text-white">Net Balance</strong> ({formatCurrency(effectiveNetBalance)}) minus allocated Tabungs.
              </p>
              <p className="text-slate-400 text-[10px]">
                Expenses logged without picking a Tabung deduct directly from this unallocated balance.
              </p>
            </div>
          </div>

          {/* Card 2: Total in Active Tabungs */}
          <div className="bg-purple-50/60 border border-purple-100 rounded-xl p-4 sm:p-5 shadow-2xs">
            <div className="flex items-center justify-between text-purple-900 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-purple-700 flex items-center gap-1.5">
                <FolderArchive className="w-4 h-4 text-purple-600" />
                Allocated to Tabungs
              </span>
              <span className="text-[11px] font-semibold bg-purple-100 text-purple-800 px-2 py-0.5 rounded-full">
                {tabungs.length} Active {tabungs.length === 1 ? 'Jar' : 'Jars'}
              </span>
            </div>
            <div className="text-2xl sm:text-3xl font-bold font-mono tracking-tight text-purple-900">
              {formatCurrency(totalTabungsBalance)}
            </div>
            <p className="mt-2 text-[11px] text-purple-800/80 leading-relaxed">
              Total funds partitioned inside your specific budget envelopes.
            </p>
          </div>

          {/* Card 3: Total Combined Managed Money */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-2xs">
            <div className="flex items-center justify-between text-slate-600 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Wallet className="w-4 h-4 text-slate-600" />
                Net Managed Balance
              </span>
              <div className="flex items-center gap-1.5">
                {onEditNetBalance && (
                  <button
                    type="button"
                    onClick={onEditNetBalance}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-purple-700 hover:text-purple-900 bg-purple-50 hover:bg-purple-100 border border-purple-200/80 px-2 py-0.5 rounded-md transition-colors"
                    title="Edit / Calibrate Net Balance"
                  >
                    <Edit3 className="w-3 h-3" />
                    <span>Edit</span>
                  </button>
                )}
                <span className="text-[11px] font-semibold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full">
                  General + Jars
                </span>
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-bold font-mono tracking-tight text-slate-900">
              {formatCurrency(totalCombinedFunds)}
            </div>
            <div className="mt-2.5 w-full bg-slate-100 rounded-full h-2 flex overflow-hidden">
              <div
                className="bg-slate-800 h-full transition-all"
                style={{
                  width: `${totalCombinedFunds > 0 ? Math.max(0, Math.min(100, (generalAmount / totalCombinedFunds) * 100)) : 0}%`
                }}
                title={`General: ${totalCombinedFunds > 0 ? Math.round((generalAmount / totalCombinedFunds) * 100) : 0}%`}
              />
              <div
                className="bg-purple-600 h-full transition-all"
                style={{
                  width: `${totalCombinedFunds > 0 ? Math.max(0, Math.min(100, (totalTabungsBalance / totalCombinedFunds) * 100)) : 0}%`
                }}
                title={`Tabungs: ${totalCombinedFunds > 0 ? Math.round((totalTabungsBalance / totalCombinedFunds) * 100) : 0}%`}
              />
            </div>
            <div className="mt-1.5 flex justify-between text-[10px] text-slate-500 font-medium">
              <span>● General ({totalCombinedFunds > 0 ? Math.round((generalAmount / totalCombinedFunds) * 100) : 0}%)</span>
              <span>● Tabungs ({totalCombinedFunds > 0 ? Math.round((totalTabungsBalance / totalCombinedFunds) * 100) : 0}%)</span>
            </div>
          </div>
        </div>

        {/* Create New Tabung Input Section (Expandable / Inline) */}
        {isFormOpen && (
          <div className="mt-6 pt-5 border-t border-slate-100 bg-slate-50/70 -mx-4 -mb-4 sm:-mx-6 sm:-mb-6 p-4 sm:p-6 rounded-b-xl animate-fadeIn">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-purple-600"></span>
                <h3 className="text-sm font-bold text-slate-900">Create New Tabung (Budget Jar)</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Tabung Name */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1 uppercase tracking-wider">
                    Tabung Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Tabung Makan Bulanan, Tabung Dating"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 text-slate-900 font-medium"
                  />

                  {/* Suggestion Chips */}
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {PRESET_SUGGESTIONS.map((sug) => (
                      <button
                        key={sug}
                        type="button"
                        onClick={() => setName(sug)}
                        className="text-[10px] bg-white border border-slate-200 hover:border-purple-300 text-slate-600 hover:text-purple-700 px-2 py-0.5 rounded-md transition-colors"
                      >
                        + {sug}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Initial Monetary Allocation */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1 uppercase tracking-wider">
                    Initial Monetary Allocation (RM)
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-xs font-bold text-slate-400 font-mono">
                      RM
                    </span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      required
                      placeholder="0.00"
                      value={initialAllocation}
                      onChange={(e) => setInitialAllocation(e.target.value)}
                      className="w-full pl-10 pr-3 py-2 text-sm font-mono font-semibold bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 text-slate-900"
                    />
                  </div>

                  {/* Deduct checkbox */}
                  <div className="mt-2.5 flex items-start gap-2">
                    <input
                      type="checkbox"
                      id="deductFromGeneralCheckbox"
                      checked={deductFromGeneral}
                      onChange={(e) => setDeductFromGeneral(e.target.checked)}
                      className="mt-0.5 rounded text-purple-600 focus:ring-purple-500"
                    />
                    <label htmlFor="deductFromGeneralCheckbox" className="text-xs text-slate-600 select-none">
                      Deduct allocation from available <strong>General Amount</strong> (RM {generalAmount.toFixed(2)})
                    </label>
                  </div>
                </div>
              </div>

              {/* Color Theme Selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5 uppercase tracking-wider">
                  Jar Theme Color
                </label>
                <div className="flex items-center gap-2">
                  {COLOR_OPTIONS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setSelectedColor(c.id)}
                      className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${c.bg} ${
                        selectedColor === c.id ? 'ring-2 ring-offset-2 ring-slate-900 scale-110 shadow-xs' : 'opacity-80 hover:opacity-100'
                      }`}
                      title={c.label}
                    />
                  ))}
                </div>
              </div>

              {/* Submit Button */}
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors shadow-xs"
                >
                  Save & Create Tabung
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      {/* Active Tabungs List */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              Active Tabungs ({tabungs.length})
            </h3>
            <span className="text-xs text-slate-500">Pick any Tabung when logging an expense to deduct from it</span>
          </div>
        </div>

        {tabungs.length === 0 ? (
          <div className="bg-white border border-dashed border-slate-300 rounded-xl p-8 text-center">
            <FolderArchive className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <h4 className="text-sm font-semibold text-slate-800">No Tabung Created Yet</h4>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Create your first envelope (e.g. Tabung Makan Bulanan or Tabung Dating) to start partitioning your budget!
            </p>
            <button
              type="button"
              onClick={() => setIsFormOpen(true)}
              className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Create First Tabung</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {tabungs.map((t) => {
              const theme = getColorTheme(t.color);
              const isDeficit = t.currentBalance < 0;
              const hasInitial = t.initialAllocation > 0;
              const percentageLeft = hasInitial
                ? Math.round((t.currentBalance / t.initialAllocation) * 100)
                : 100;

              return (
                <div
                  key={t.id}
                  className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-xs flex flex-col justify-between hover:border-slate-300 transition-all group"
                >
                  <div>
                    {/* Top Row: Name and delete icon */}
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        <span className={`w-3 h-3 rounded-full ${theme.bg} shrink-0`} />
                        <h4 className="text-sm font-bold text-slate-900 group-hover:text-purple-700 transition-colors">
                          {t.name}
                        </h4>
                      </div>
                      <button
                        type="button"
                        onClick={() => setTabungToDelete(t)}
                        className="text-slate-300 hover:text-rose-600 transition-colors p-1"
                        title="Delete Tabung"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Current Balance */}
                    <div className="mt-2">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Current Balance
                      </div>
                      <div
                        className={`text-2xl font-bold font-mono tracking-tight tabular-nums mt-0.5 ${
                          isDeficit ? 'text-rose-600' : 'text-slate-900'
                        }`}
                      >
                        {isDeficit ? `-${formatCurrency(t.currentBalance)}` : formatCurrency(t.currentBalance)}
                      </div>
                    </div>

                    {/* Initial Allocation & Status */}
                    <div className="mt-3 text-xs text-slate-500 flex items-center justify-between">
                      <span>Initial: {formatCurrency(t.initialAllocation)}</span>
                      {isDeficit ? (
                        <span className="text-[10px] font-bold text-rose-600 bg-rose-50 border border-rose-100 px-1.5 py-0.5 rounded">
                          Deficit
                        </span>
                      ) : percentageLeft <= 20 ? (
                        <span className="text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-100 px-1.5 py-0.5 rounded">
                          Low ({percentageLeft}%)
                        </span>
                      ) : (
                        <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-100 px-1.5 py-0.5 rounded">
                          Healthy ({percentageLeft}%)
                        </span>
                      )}
                    </div>

                    {/* Progress Bar */}
                    {hasInitial && (
                      <div className="mt-2 w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                        <div
                          className={`h-full transition-all ${
                            isDeficit
                              ? 'bg-rose-500'
                              : percentageLeft <= 20
                              ? 'bg-amber-500'
                              : theme.bg
                          }`}
                          style={{ width: `${Math.max(0, Math.min(100, percentageLeft))}%` }}
                        />
                      </div>
                    )}
                  </div>

                  {/* Actions Row */}
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setTopUpTarget(t);
                        setTopUpAmount('');
                        setTopUpFromGeneral(true);
                      }}
                      className="flex-1 py-1.5 px-2 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-lg transition-colors text-center"
                    >
                      + Top Up
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTransferFrom(t.id);
                        setTransferTo('general');
                        setTransferAmount('');
                        setIsTransferModalOpen(true);
                      }}
                      className="flex-1 py-1.5 px-2 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-lg transition-colors text-center"
                    >
                      ⇄ Transfer
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal: Transfer Funds */}
      {isTransferModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-xl max-w-md w-full p-5 sm:p-6 shadow-xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <ArrowRightLeft className="w-4 h-4 text-purple-600" />
                <h3 className="text-base font-bold text-slate-900">Transfer Funds</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsTransferModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {transferError && (
              <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg">
                {transferError}
              </div>
            )}

            <form onSubmit={handleExecuteTransfer} className="space-y-4">
              {/* From */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1 uppercase tracking-wider">
                  Transfer From (Source)
                </label>
                <select
                  value={transferFrom}
                  onChange={(e) => setTransferFrom(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 text-slate-900"
                >
                  <option value="general">General Amount (RM {generalAmount.toFixed(2)})</option>
                  {tabungs.map((t) => (
                    <option key={t.id} value={t.id}>
                      🏺 {t.name} (RM {t.currentBalance.toFixed(2)})
                    </option>
                  ))}
                </select>
              </div>

              {/* To */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1 uppercase tracking-wider">
                  Transfer To (Destination)
                </label>
                <select
                  value={transferTo}
                  onChange={(e) => setTransferTo(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 text-slate-900"
                >
                  <option value="general">General Amount (RM {generalAmount.toFixed(2)})</option>
                  {tabungs.map((t) => (
                    <option key={t.id} value={t.id}>
                      🏺 {t.name} (RM {t.currentBalance.toFixed(2)})
                    </option>
                  ))}
                </select>
              </div>

              {/* Amount */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1 uppercase tracking-wider">
                  Transfer Amount (RM)
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-xs font-bold text-slate-400 font-mono">
                    RM
                  </span>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    placeholder="0.00"
                    value={transferAmount}
                    onChange={(e) => setTransferAmount(e.target.value)}
                    className="w-full pl-10 pr-3 py-2 text-sm font-mono font-semibold bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 text-slate-900"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsTransferModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors shadow-xs"
                >
                  Confirm Transfer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Top Up Target */}
      {topUpTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-xl max-w-sm w-full p-5 sm:p-6 shadow-xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <PlusCircle className="w-4 h-4 text-purple-600" />
                <h3 className="text-base font-bold text-slate-900">
                  Top Up {topUpTarget === 'general' ? 'General Amount' : topUpTarget.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setTopUpTarget(null)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleExecuteTopUp} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1 uppercase tracking-wider">
                  Top Up Amount (RM)
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-xs font-bold text-slate-400 font-mono">
                    RM
                  </span>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    placeholder="0.00"
                    value={topUpAmount}
                    onChange={(e) => setTopUpAmount(e.target.value)}
                    className="w-full pl-10 pr-3 py-2 text-sm font-mono font-semibold bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 text-slate-900"
                  />
                </div>
              </div>

              {topUpTarget === 'general' ? (
                <p className="text-[11px] text-slate-500 bg-slate-50 border border-slate-200 rounded-lg p-2.5 leading-relaxed">
                  Topping up General Amount logs an <strong className="text-purple-700">Income</strong> transaction to your Google Sheet, immediately increasing your <strong>Net Balance</strong> and unallocated funds.
                </p>
              ) : (
                <div className="space-y-2 pt-1">
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                    Funding Source
                  </label>
                  <div className="space-y-1.5 text-xs text-slate-700">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="topUpSource"
                        checked={topUpFromGeneral}
                        onChange={() => setTopUpFromGeneral(true)}
                        className="text-purple-600 focus:ring-purple-500"
                      />
                      <span>
                        Transfer from unallocated General Amount (RM {generalAmount.toFixed(2)} available)
                      </span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="topUpSource"
                        checked={!topUpFromGeneral}
                        onChange={() => setTopUpFromGeneral(false)}
                        className="text-purple-600 focus:ring-purple-500"
                      />
                      <span>Fresh injection (Logs new Income transaction to Google Sheet)</span>
                    </label>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setTopUpTarget(null)}
                  className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors shadow-xs"
                >
                  Confirm Top Up
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Delete Confirmation */}
      {tabungToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-xl max-w-sm w-full p-5 sm:p-6 shadow-xl border border-slate-200">
            <div className="flex items-center gap-2 text-rose-600 mb-2">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <h3 className="text-base font-bold text-slate-900">Delete Tabung?</h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed mb-4">
              Are you sure you want to delete <strong>"{tabungToDelete.name}"</strong>? Current balance is{' '}
              <strong>RM {tabungToDelete.currentBalance.toFixed(2)}</strong>.
            </p>

            {tabungToDelete.currentBalance > 0 && (
              <div className="mb-4 p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <label className="flex items-start gap-2 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={returnToGeneralOnDelete}
                    onChange={(e) => setReturnToGeneralOnDelete(e.target.checked)}
                    className="mt-0.5 rounded text-purple-600 focus:ring-purple-500"
                  />
                  <span>
                    Return remaining <strong>RM {tabungToDelete.currentBalance.toFixed(2)}</strong> back to General Amount.
                  </span>
                </label>
              </div>
            )}

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setTabungToDelete(null)}
                className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg transition-colors shadow-xs"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
