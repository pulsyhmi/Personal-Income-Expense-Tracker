import React, { useState } from 'react';
import { GOOGLE_SHEET_ID } from '../services/gasCode';
import { Link2, CheckCircle2, AlertCircle, Sparkles, ExternalLink, X } from 'lucide-react';

interface UrlSetupModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUrl: string;
  onSaveUrl: (url: string) => Promise<boolean>;
  onEnableDemo: () => void;
  onOpenGasCode: () => void;
}

export const UrlSetupModal: React.FC<UrlSetupModalProps> = ({
  isOpen,
  onClose,
  currentUrl,
  onSaveUrl,
  onEnableDemo,
  onOpenGasCode
}) => {
  const [urlInput, setUrlInput] = useState(currentUrl);
  const [isVerifying, setIsVerifying] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const trimmed = urlInput.trim();
    if (!trimmed) {
      setErrorMsg('Please enter a valid Google Apps Script Web App URL or click "Use Demo Mode".');
      return;
    }

    if (!trimmed.startsWith('https://script.google.com/macros/s/')) {
      setErrorMsg('Invalid format. A Google Apps Script Web App URL starts with "https://script.google.com/macros/s/..."');
      return;
    }

    setIsVerifying(true);
    try {
      const ok = await onSaveUrl(trimmed);
      if (ok) {
        setSuccessMsg('Successfully connected to Google Sheet!');
        setTimeout(() => {
          onClose();
        }, 1200);
      } else {
        setErrorMsg('Could not verify Google Apps Script. Check deployment settings (Who has access: Anyone) or try again.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Connection error. Ensure your Web App is deployed as "Anyone".');
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 shadow-xl overflow-hidden transition-all animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-6 pb-4 border-b border-slate-100 flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <Link2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Connect Google Apps Script</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Target Sheet ID:{' '}
                <span className="font-mono text-slate-700 bg-slate-100 px-1 py-0.5 rounded">
                  {GOOGLE_SHEET_ID.substring(0, 12)}...
                </span>
              </p>
            </div>
          </div>
          {currentUrl && (
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-600 p-1 rounded-md"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          <p className="text-xs text-slate-600 leading-relaxed">
            Enter your deployed <strong>Google Apps Script Web App URL</strong> to sync data directly with your personal Google Sheet. This URL will be saved locally in your browser so you don’t need to enter it again.
          </p>

          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg flex items-start gap-2 text-xs text-rose-800">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 bg-purple-50 border border-purple-200 rounded-lg flex items-center gap-2 text-xs text-purple-800">
              <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5 uppercase tracking-wider">
                Google Apps Script Web App URL
              </label>
              <input
                type="url"
                required
                placeholder="https://script.google.com/macros/s/AKfycbx.../exec"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono bg-white border border-slate-300 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-purple-500/20 focus:border-purple-600 text-slate-900"
              />
              <div className="flex items-center justify-between mt-1.5 text-[11px] text-slate-500">
                <span>Must end with <code className="font-mono bg-slate-100 px-1 rounded">/exec</code></span>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenGasCode();
                  }}
                  className="text-purple-700 hover:underline flex items-center gap-1 font-medium"
                >
                  <ExternalLink className="w-3 h-3" />
                  View setup script & guide
                </button>
              </div>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-center gap-2">
              <button
                type="submit"
                disabled={isVerifying}
                className="w-full sm:flex-1 py-2 px-4 rounded-lg font-medium text-xs text-white bg-purple-600 hover:bg-purple-700 transition-colors shadow-xs flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                {isVerifying ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Connecting & Testing...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Save & Connect Sheet</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  onEnableDemo();
                  onClose();
                }}
                className="w-full sm:w-auto py-2 px-3 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center justify-center gap-1"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>Use Demo Mode</span>
              </button>
            </div>
          </form>
        </div>

        {/* Footer tip */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 text-[11px] text-slate-500 flex items-center justify-between">
          <span>Make sure Apps Script is deployed with <strong>Who has access: Anyone</strong>.</span>
        </div>
      </div>
    </div>
  );
};
