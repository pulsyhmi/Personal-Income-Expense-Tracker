/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  CategorySettings,
  ConnectionStatus,
  Transaction,
  AddTransactionPayload,
  Tabung
} from './types';
import {
  fetchSheetData,
  addTransactionToSheet,
  getSavedWebAppUrl,
  saveWebAppUrl,
  getLocalCachedData
} from './services/googleSheets';
import { GOOGLE_SHEET_ID } from './services/gasCode';
import {
  getSavedTabungs,
  saveTabungs,
  calculateGeneralAmount,
  saveGeneralAmount,
  deductExpense,
  addIncome,
  createNewTabung,
  transferFunds,
  removeTabung
} from './services/tabungService';

import { Navbar } from './components/Navbar';
import { StatsCards } from './components/StatsCards';
import { TransactionForm } from './components/TransactionForm';
import { RecentActivity } from './components/RecentActivity';
import { AnalyticsCharts } from './components/AnalyticsCharts';
import { TransactionList } from './components/TransactionList';
import { TabungManager } from './components/TabungManager';
import { EditNetBalanceModal } from './components/EditNetBalanceModal';
import { UrlSetupModal } from './components/UrlSetupModal';
import { GasGuideModal } from './components/GasGuideModal';
import { SingleHtmlExportModal } from './components/SingleHtmlExportModal';

import {
  Sparkles,
  ExternalLink,
  FileSpreadsheet,
  PlusCircle,
  BarChart3,
  Clock,
  FolderArchive
} from 'lucide-react';

type MobileTab = 'record' | 'tabung' | 'dashboard' | 'history';

export default function App() {
  const [categories, setCategories] = useState<CategorySettings>({
    income: [],
    expense: []
  });
  const [records, setRecords] = useState<Transaction[]>([]);
  const [status, setStatus] = useState<ConnectionStatus>('unconfigured');
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [mobileTab, setMobileTab] = useState<MobileTab>('record');

  // Tabung State
  const [tabungs, setTabungs] = useState<Tabung[]>([]);

  // Net Balance strictly follows records: Total Income - Total Expense
  const netBalance = useMemo(() => {
    return records.reduce((acc, item) => {
      const amt = Number(item.amount) || 0;
      return item.type === 'Income' ? acc + amt : acc - amt;
    }, 0);
  }, [records]);

  // General Amount strictly follows Net Balance:
  // General Amount (Unallocated) = Net Balance - Total Allocated to Tabungs
  const generalAmount = useMemo(() => {
    const unallocated = calculateGeneralAmount(netBalance, tabungs);
    saveGeneralAmount(unallocated);
    return unallocated;
  }, [netBalance, tabungs]);

  // Load initial Tabung data
  useEffect(() => {
    const loadedTabungs = getSavedTabungs();
    setTabungs(loadedTabungs);
  }, []);

  // Modals
  const [isUrlModalOpen, setIsUrlModalOpen] = useState<boolean>(false);
  const [isGasCodeModalOpen, setIsGasCodeModalOpen] = useState<boolean>(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState<boolean>(false);
  const [isEditNetBalanceModalOpen, setIsEditNetBalanceModalOpen] = useState<boolean>(false);

  const webAppUrl = getSavedWebAppUrl();

  // Load initial Google Sheets data
  const loadData = useCallback(async (url?: string) => {
    setIsSyncing(true);
    const targetUrl = url !== undefined ? url : getSavedWebAppUrl();

    if (!targetUrl) {
      // Demo mode fallback
      const cached = getLocalCachedData();
      setCategories(cached.categories);
      setRecords(cached.records);
      setStatus('demo');
      setIsSyncing(false);
      return;
    }

    try {
      setStatus('connecting');
      const response = await fetchSheetData(targetUrl);
      if (response.status === 'success') {
        setCategories(response.categories);
        setRecords(response.records);
        setStatus('connected');
      } else {
        throw new Error(response.message || 'Failed to fetch data');
      }
    } catch (err) {
      console.warn('Could not connect to Google Apps Script Web App:', err);
      // Fallback to cached data
      const cached = getLocalCachedData();
      setCategories(cached.categories);
      setRecords(cached.records);
      setStatus('error');
    } finally {
      setIsSyncing(false);
    }
  }, []);

  useEffect(() => {
    const saved = getSavedWebAppUrl();
    if (!saved) {
      // Prompt user on first open
      setIsUrlModalOpen(true);
      const cached = getLocalCachedData();
      setCategories(cached.categories);
      setRecords(cached.records);
      setStatus('demo');
    } else {
      loadData(saved);
    }
  }, [loadData]);

  // Handle URL Save
  const handleSaveUrl = async (newUrl: string): Promise<boolean> => {
    try {
      const response = await fetchSheetData(newUrl);
      if (response.status === 'success') {
        saveWebAppUrl(newUrl);
        setCategories(response.categories);
        setRecords(response.records);
        setStatus('connected');
        return true;
      }
      return false;
    } catch (err) {
      console.error('Validation failed:', err);
      return false;
    }
  };

  // Switch to Demo
  const handleEnableDemo = () => {
    saveWebAppUrl('');
    const cached = getLocalCachedData();
    setCategories(cached.categories);
    setRecords(cached.records);
    setStatus('demo');
  };

  // Submit new transaction with conditional Tabung vs General Amount deduction/addition logic
  const handleAddTransaction = async (payload: AddTransactionPayload): Promise<boolean> => {
    setIsSubmitting(true);
    try {
      const newRecord = await addTransactionToSheet(payload);
      // Prepend newly created record immediately
      setRecords((prev) => [newRecord, ...prev]);

      // Conditional Deduction / Deposit Logic:
      // If a specific Tabung was selected:
      //   - Expense: deduct strictly from that Tabung's currentBalance
      //   - Income: deposit strictly into that Tabung's currentBalance
      // If blank/unallocated:
      //   - Tabungs are untouched.
      //   - Since records updated with newRecord, netBalance automatically adjusts,
      //     and generalAmount (which strictly equals netBalance - totalAllocated) adjusts!
      if (payload.tabungId) {
        if (payload.type === 'Expense') {
          const { updatedTabungs } = deductExpense(
            payload.amount,
            payload.tabungId,
            netBalance,
            tabungs
          );
          setTabungs(updatedTabungs);
        } else {
          const { updatedTabungs } = addIncome(
            payload.amount,
            payload.tabungId,
            netBalance,
            tabungs
          );
          setTabungs(updatedTabungs);
        }
      }

      return true;
    } catch (err: any) {
      console.error('Failed to add transaction:', err);
      alert(err.message || 'Failed to add transaction to Google Sheet.');
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  // Tabung Management Handlers
  const handleCreateTabung = async (data: {
    name: string;
    initialAllocation: number;
    color?: string;
    deductFromGeneral?: boolean;
  }) => {
    const { updatedTabungs, newTabung } = createNewTabung(
      data,
      netBalance,
      tabungs
    );
    setTabungs(updatedTabungs);

    // If the user specified fresh external injection (not deducting from unallocated funds),
    // log an Income transaction to fund this tabung in Google Sheet so Net Balance increases to match!
    if (!data.deductFromGeneral && data.initialAllocation > 0) {
      await handleAddTransaction({
        date: new Date().toISOString().split('T')[0],
        type: 'Income',
        category: 'Other Income',
        amount: data.initialAllocation,
        note: `Initial funding for Tabung: ${data.name}`,
        tabungId: newTabung.id,
        tabungName: newTabung.name
      });
    }
  };

  const handleDeleteTabung = (tabungId: string, returnToGeneral: boolean) => {
    const { updatedTabungs } = removeTabung(
      tabungId,
      returnToGeneral,
      netBalance,
      tabungs
    );
    setTabungs(updatedTabungs);
  };

  const handleTransferFunds = (fromId: string, toId: string, amount: number) => {
    const result = transferFunds(fromId, toId, amount, netBalance, tabungs);
    if (result.success) {
      setTabungs(result.updatedTabungs);
    }
    return result;
  };

  const handleTopUpGeneral = async (amount: number) => {
    await handleAddTransaction({
      date: new Date().toISOString().split('T')[0],
      type: 'Income',
      category: 'Other Income',
      amount: amount,
      note: 'Deposit / Top up into General Amount (Unallocated)',
      tabungId: undefined
    });
  };

  const handleTopUpTabung = async (tabungId: string, amount: number, deductFromGeneral: boolean) => {
    if (!deductFromGeneral) {
      // Fresh injection -> Log as Income directly into this Tabung in Google Sheet!
      const target = tabungs.find((t) => t.id === tabungId);
      await handleAddTransaction({
        date: new Date().toISOString().split('T')[0],
        type: 'Income',
        category: 'Other Income',
        amount: amount,
        note: `Fresh top-up into ${target?.name || 'Tabung'}`,
        tabungId: tabungId,
        tabungName: target?.name
      });
    } else {
      // Transfer from unallocated General Amount into this Tabung
      const updatedTabungs = tabungs.map((t) =>
        t.id === tabungId
          ? { ...t, currentBalance: Number((t.currentBalance + amount).toFixed(2)) }
          : t
      );
      setTabungs(updatedTabungs);
      saveTabungs(updatedTabungs);
    }
  };

  const handleAdjustNetBalance = async (
    targetBalance: number,
    note: string,
    date: string
  ): Promise<boolean> => {
    const diff = Number((targetBalance - netBalance).toFixed(2));
    if (Math.abs(diff) < 0.001) {
      return true;
    }

    const isIncrease = diff > 0;
    const amount = Math.abs(diff);

    return await handleAddTransaction({
      date: date || new Date().toISOString().split('T')[0],
      type: isIncrease ? 'Income' : 'Expense',
      category: isIncrease ? 'Other Income' : 'Other Expense',
      amount: amount,
      note: note || `Net Balance adjusted to RM ${targetBalance.toFixed(2)}`,
      tabungId: undefined
    });
  };

  const sheetUrl = `https://docs.google.com/spreadsheets/d/${GOOGLE_SHEET_ID}/edit`;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      {/* Top Navbar */}
      <Navbar
        status={status}
        isSyncing={isSyncing}
        onRefresh={() => loadData()}
        onOpenSettings={() => setIsUrlModalOpen(true)}
        onOpenGasCode={() => setIsGasCodeModalOpen(true)}
        onOpenExport={() => setIsExportModalOpen(true)}
      />

      {/* Mobile Top View Switcher */}
      <div className="lg:hidden sticky top-14 z-20 bg-white/95 backdrop-blur border-b border-slate-200 px-3 py-2">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl max-w-md mx-auto shadow-2xs">
          <button
            type="button"
            onClick={() => setMobileTab('record')}
            className={`flex-1 flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg text-xs font-semibold transition-all ${
              mobileTab === 'record'
                ? 'bg-purple-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Record</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileTab('tabung')}
            className={`flex-1 flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg text-xs font-semibold transition-all ${
              mobileTab === 'tabung'
                ? 'bg-purple-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FolderArchive className="w-3.5 h-3.5" />
            <span>Tabung</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileTab('dashboard')}
            className={`flex-1 flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg text-xs font-semibold transition-all ${
              mobileTab === 'dashboard'
                ? 'bg-purple-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Stats</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileTab('history')}
            className={`flex-1 flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg text-xs font-semibold transition-all ${
              mobileTab === 'history'
                ? 'bg-purple-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>History</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8">
        
        {/* MOBILE VIEW (lg:hidden) */}
        <div className="block lg:hidden space-y-5">
          {mobileTab === 'record' && (
            <div className="space-y-4">
              {/* Record Form right at top */}
              <TransactionForm
                categories={categories}
                tabungs={tabungs}
                generalAmount={generalAmount}
                isSubmitting={isSubmitting}
                onSubmit={handleAddTransaction}
              />

              {/* Recent Activity */}
              <RecentActivity records={records} limit={5} />

              {/* Demo Notice */}
              {status === 'demo' && (
                <div className="bg-amber-50 border border-amber-200/80 rounded-xl p-3.5 flex items-center justify-between gap-3 text-amber-900 text-xs">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>Demo mode. Connect your Google Sheet for real syncing.</span>
                  </div>
                  <button
                    onClick={() => setIsUrlModalOpen(true)}
                    className="px-2.5 py-1 text-xs font-medium bg-amber-600 text-white rounded-md shrink-0 shadow-xs"
                  >
                    Connect
                  </button>
                </div>
              )}
            </div>
          )}

          {mobileTab === 'tabung' && (
            <div>
              <TabungManager
                tabungs={tabungs}
                generalAmount={generalAmount}
                netBalance={netBalance}
                onEditNetBalance={() => setIsEditNetBalanceModalOpen(true)}
                onCreateTabung={handleCreateTabung}
                onDeleteTabung={handleDeleteTabung}
                onTransferFunds={handleTransferFunds}
                onTopUpGeneral={handleTopUpGeneral}
                onTopUpTabung={handleTopUpTabung}
              />
            </div>
          )}

          {mobileTab === 'dashboard' && (
            <div className="space-y-5">
              {status === 'demo' && (
                <div className="bg-amber-50 border border-amber-200/80 rounded-xl p-3.5 flex items-center justify-between gap-3 text-amber-900 text-xs">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>Demo preview. Connect sheet to see your real metrics.</span>
                  </div>
                  <button
                    onClick={() => setIsUrlModalOpen(true)}
                    className="px-2.5 py-1 text-xs font-medium bg-amber-600 text-white rounded-md shrink-0 shadow-xs"
                  >
                    Connect
                  </button>
                </div>
              )}
              <StatsCards
                records={records}
                onEditNetBalance={() => setIsEditNetBalanceModalOpen(true)}
              />
              <AnalyticsCharts records={records} />
            </div>
          )}

          {mobileTab === 'history' && (
            <div>
              <TransactionList
                records={records}
                onRefresh={() => loadData()}
                isSyncing={isSyncing}
              />
            </div>
          )}
        </div>

        {/* DESKTOP VIEW (hidden lg:grid) */}
        <div className="hidden lg:grid lg:grid-cols-12 gap-8 items-start">
          {/* Banner if in Demo mode */}
          {status === 'demo' && (
            <div className="col-span-12 bg-amber-50 border border-amber-200/80 rounded-xl p-4 flex items-center justify-between gap-3 text-amber-900 shadow-xs">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-100 rounded-lg text-amber-700 shrink-0">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold">
                    You are currently previewing with Demo Data
                  </p>
                  <p className="text-[11px] text-amber-800/80 mt-0.5">
                    Connect your deployed Google Apps Script to read and write directly to your Google Sheet (ID: {GOOGLE_SHEET_ID.substring(0, 10)}...).
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => setIsGasCodeModalOpen(true)}
                  className="px-3 py-1.5 text-xs font-medium bg-amber-100/80 hover:bg-amber-200 text-amber-900 rounded-lg transition-colors"
                >
                  View Setup Script
                </button>
                <button
                  onClick={() => setIsUrlModalOpen(true)}
                  className="px-3 py-1.5 text-xs font-medium bg-amber-600 hover:bg-amber-700 text-white rounded-lg transition-colors shadow-xs"
                >
                  Connect Sheet URL
                </button>
              </div>
            </div>
          )}

          {/* Summary Stats */}
          <div className="col-span-12">
            <StatsCards
              records={records}
              onEditNetBalance={() => setIsEditNetBalanceModalOpen(true)}
            />
          </div>

          {/* Tabung (Budget Envelopes & Jars) Management Section */}
          <div className="col-span-12">
            <TabungManager
              tabungs={tabungs}
              generalAmount={generalAmount}
              netBalance={netBalance}
              onEditNetBalance={() => setIsEditNetBalanceModalOpen(true)}
              onCreateTabung={handleCreateTabung}
              onDeleteTabung={handleDeleteTabung}
              onTransferFunds={handleTransferFunds}
              onTopUpGeneral={handleTopUpGeneral}
              onTopUpTabung={handleTopUpTabung}
            />
          </div>

          {/* Left Column: Transaction Input Form & Recent Activity */}
          <div className="col-span-5 space-y-6">
            <TransactionForm
              categories={categories}
              tabungs={tabungs}
              generalAmount={generalAmount}
              isSubmitting={isSubmitting}
              onSubmit={handleAddTransaction}
            />
            <RecentActivity records={records} limit={5} />
          </div>

          {/* Right Column: Visual Dashboard & Analytics Chart */}
          <div className="col-span-7">
            <AnalyticsCharts records={records} />
          </div>

          {/* Full-width Historical Transactions List */}
          <div className="col-span-12">
            <TransactionList
              records={records}
              onRefresh={() => loadData()}
              isSyncing={isSyncing}
            />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 mt-12 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <div className="flex items-center gap-2">
            <span>Linked to Google Sheet ID:</span>
            <a
              href={sheetUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-slate-700 hover:text-purple-700 underline flex items-center gap-1"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>{GOOGLE_SHEET_ID.substring(0, 16)}...</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <button
              onClick={() => setIsGasCodeModalOpen(true)}
              className="hover:text-slate-900 transition-colors"
            >
              Apps Script Code
            </button>
            <span aria-hidden="true">·</span>
            <button
              onClick={() => setIsExportModalOpen(true)}
              className="hover:text-slate-900 transition-colors"
            >
              Single HTML Export
            </button>
            <span aria-hidden="true">·</span>
            <button
              onClick={() => setIsUrlModalOpen(true)}
              className="hover:text-slate-900 transition-colors"
            >
              Connection Settings
            </button>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <UrlSetupModal
        isOpen={isUrlModalOpen}
        onClose={() => setIsUrlModalOpen(false)}
        currentUrl={webAppUrl}
        onSaveUrl={handleSaveUrl}
        onEnableDemo={handleEnableDemo}
        onOpenGasCode={() => setIsGasCodeModalOpen(true)}
      />

      <GasGuideModal
        isOpen={isGasCodeModalOpen}
        onClose={() => setIsGasCodeModalOpen(false)}
        onOpenConnect={() => {
          setIsGasCodeModalOpen(false);
          setIsUrlModalOpen(true);
        }}
      />

      <SingleHtmlExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
      />

      <EditNetBalanceModal
        isOpen={isEditNetBalanceModalOpen}
        onClose={() => setIsEditNetBalanceModalOpen(false)}
        currentNetBalance={netBalance}
        tabungs={tabungs}
        generalAmount={generalAmount}
        onAdjustNetBalance={handleAdjustNetBalance}
        isSubmitting={isSubmitting}
      />
    </div>
  );
}
