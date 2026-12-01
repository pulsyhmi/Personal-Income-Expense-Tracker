import React, { useState } from 'react';
import { APPS_SCRIPT_CODE, GOOGLE_SHEET_ID } from '../services/gasCode';
import { Code2, Copy, Check, ExternalLink, X, FileSpreadsheet, ShieldAlert } from 'lucide-react';

interface GasGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenConnect: () => void;
}

export const GasGuideModal: React.FC<GasGuideModalProps> = ({
  isOpen,
  onClose,
  onOpenConnect
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(APPS_SCRIPT_CODE);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const sheetUrl = `https://docs.google.com/spreadsheets/d/${GOOGLE_SHEET_ID}/edit`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-3xl w-full border border-slate-200 shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="p-6 pb-4 border-b border-slate-100 flex items-start justify-between bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-600 text-white flex items-center justify-center">
              <Code2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Google Apps Script Deployment Guide</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Backend connection for Sheet ID:{' '}
                <span className="font-mono text-slate-700 bg-slate-200/70 px-1 py-0.5 rounded">
                  {GOOGLE_SHEET_ID}
                </span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-slate-700 text-xs">
          {/* Quick Steps */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900 mb-3">Quick Deployment Steps</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <div className="font-semibold text-slate-900 mb-1 flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-full bg-purple-100 text-purple-800 text-[11px] font-bold flex items-center justify-center">1</span>
                  Open Google Sheet
                </div>
                <p className="text-slate-600">
                  Open your sheet and verify two tabs exist: <strong>“Data”</strong> and <strong>“Settings”</strong>.
                </p>
                <a
                  href={sheetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1 text-purple-700 hover:underline font-medium"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  Open Sheet in Google Drive
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <div className="font-semibold text-slate-900 mb-1 flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-full bg-purple-100 text-purple-800 text-[11px] font-bold flex items-center justify-center">2</span>
                  Open Script Editor
                </div>
                <p className="text-slate-600">
                  In Google Sheets menu, click <strong>Extensions</strong> &rarr; <strong>Apps Script</strong>.
                </p>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <div className="font-semibold text-slate-900 mb-1 flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-full bg-purple-100 text-purple-800 text-[11px] font-bold flex items-center justify-center">3</span>
                  Paste Script Code
                </div>
                <p className="text-slate-600">
                  Delete any default code in <code>Code.gs</code> and paste the complete script below.
                </p>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <div className="font-semibold text-slate-900 mb-1 flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-full bg-purple-100 text-purple-800 text-[11px] font-bold flex items-center justify-center">4</span>
                  Deploy as Web App
                </div>
                <p className="text-slate-600">
                  Click <strong>Deploy</strong> &rarr; <strong>New deployment</strong> &rarr; Click gear & select <strong>Web app</strong>.
                </p>
              </div>
            </div>

            <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-2.5 text-amber-900">
              <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <strong className="block font-semibold">Crucial Deployment Configuration:</strong>
                <ul className="list-disc list-inside mt-0.5 space-y-0.5 text-[11px]">
                  <li>Execute as: <strong>Me (your email)</strong></li>
                  <li>Who has access: <strong>Anyone</strong> (allows the web app to submit & read records without CORS authorization blocks)</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Code Viewer */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-slate-900 uppercase tracking-wider">
                Google Apps Script Source Code (Code.gs)
              </label>
              <button
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors shadow-xs"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-purple-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied to Clipboard!' : 'Copy Script Code'}</span>
              </button>
            </div>

            <div className="relative border border-slate-300 rounded-xl overflow-hidden bg-slate-950 text-slate-100">
              <pre className="p-4 text-[11px] font-mono leading-relaxed overflow-x-auto max-h-72 select-all">
                {APPS_SCRIPT_CODE}
              </pre>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <span className="text-[11px] text-slate-500">
            Sheet ID is already embedded in the script for convenience.
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                onClose();
                onOpenConnect();
              }}
              className="px-4 py-2 text-xs font-medium text-white bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors shadow-xs"
            >
              Enter Deployed Web App URL
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
