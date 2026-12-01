import React from 'react';
import { ConnectionStatus } from '../types';
import { Sheet, Code2, Settings, Download, RefreshCw, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';

interface NavbarProps {
  status: ConnectionStatus;
  isSyncing: boolean;
  onRefresh: () => void;
  onOpenSettings: () => void;
  onOpenGasCode: () => void;
  onOpenExport: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  status,
  isSyncing,
  onRefresh,
  onOpenSettings,
  onOpenGasCode,
  onOpenExport
}) => {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 sm:h-16">
          {/* Zone 1: Single text element wordmark */}
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-purple-600 text-white flex items-center justify-center font-bold text-base sm:text-lg shadow-xs shrink-0">
              <Sheet className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
              <span className="text-base sm:text-lg font-bold tracking-tight text-slate-900 block leading-tight">
                LedgerSheet
              </span>
              <span className="text-[11px] text-slate-500 hidden sm:block">
                Google Sheets Income & Expense Tracker (RM)
              </span>
            </div>
          </div>

          {/* Zone 2: Navigation Links / Status */}
          <div className="hidden md:flex items-center gap-1.5 text-xs text-slate-600">
            <button
              onClick={onOpenSettings}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-md transition-colors border ${
                status === 'connected'
                  ? 'bg-purple-50 text-purple-800 border-purple-200 hover:bg-purple-100'
                  : status === 'demo'
                  ? 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                  : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
              }`}
              title="Click to configure Google Apps Script URL"
            >
              {status === 'connected' ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-purple-600" />
                  <span className="font-medium">Google Sheet Connected</span>
                </>
              ) : status === 'demo' ? (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                  <span className="font-medium">Demo Mode (Click to Connect Sheet)</span>
                </>
              ) : (
                <>
                  <AlertCircle className="w-3.5 h-3.5 text-slate-500" />
                  <span className="font-medium">Connect Google Sheet</span>
                </>
              )}
            </button>

            <button
              onClick={onRefresh}
              disabled={isSyncing}
              className="p-1.5 text-slate-600 hover:text-slate-900 rounded-md hover:bg-slate-100 transition-colors disabled:opacity-50"
              title="Sync / Refresh Data"
            >
              <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin text-purple-600' : ''}`} />
            </button>
          </div>

          {/* Zone 3: Primary Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              onClick={onOpenGasCode}
              className="inline-flex items-center gap-1 px-2 sm:px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg transition-colors whitespace-nowrap"
              title="View Google Apps Script Code"
            >
              <Code2 className="w-3.5 h-3.5 text-purple-600" />
              <span className="hidden sm:inline">Apps Script</span>
              <span className="text-[11px] sm:text-xs">Script</span>
            </button>

            <button
              onClick={onOpenExport}
              className="inline-flex items-center gap-1 px-2 sm:px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg transition-colors whitespace-nowrap"
              title="Download Standalone HTML"
            >
              <Download className="w-3.5 h-3.5 text-slate-600" />
              <span className="hidden sm:inline">Export</span>
              <span className="text-[11px] sm:text-xs">HTML</span>
            </button>

            <button
              onClick={onOpenSettings}
              className="inline-flex items-center gap-1 px-2 sm:px-3 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap"
              title="Configure Web App URL"
            >
              <Settings className="w-3.5 h-3.5" />
              <span className="text-[11px] sm:text-xs">URL</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
