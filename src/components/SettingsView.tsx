import React, { useState } from 'react';
import { Download, RotateCcw, Check, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { CurrencyCode } from '../types';
import { PageHeader } from './shared';

export function SettingsView() {
  const { user, logout, state, updateSettings, resetDemoData, pushToast } = useApp();
  const navigate = useNavigate();

  const [orgName, setOrgName] = useState(state.settings.organizationName);
  const [fiscalYearStart, setFiscalYearStart] = useState(state.settings.fiscalYearStart);
  const [currency, setCurrency] = useState<CurrencyCode>(state.settings.currency);
  const [defaultRoyaltyRate, setDefaultRoyaltyRate] = useState(state.settings.defaultRoyaltyRate);
  const [targetMarginPct, setTargetMarginPct] = useState(state.settings.targetMarginPct);
  const [watchlistMarginPct, setWatchlistMarginPct] = useState(state.settings.watchlistMarginPct);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      organizationName: orgName.trim() || state.settings.organizationName,
      fiscalYearStart,
      currency,
      defaultRoyaltyRate,
      targetMarginPct,
      watchlistMarginPct: Math.min(targetMarginPct - 1, watchlistMarginPct),
    });
  };

  const handleBackupJSON = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'franchaflow-workspace-backup.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    pushToast('Backup downloaded', 'JSON snapshot saved locally.', 'success');
  };

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="Settings"
        description="Manage organization details, display currency, thresholds, and workspace data"
      />

      {/* Profile Summary */}
      <section className="rounded-lg border border-[#E4E4E7] bg-white p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-[#18181B]">{user?.name}</p>
          <p className="text-xs text-[#71717A]">{user?.email} · {user?.role} · {user?.assignedRegion}</p>
        </div>
        <button
          onClick={() => {
            logout();
            navigate('/', { replace: true });
          }}
          className="inline-flex items-center gap-1.5 self-start rounded-md border border-[#E4E4E7] px-3 py-1.5 text-xs font-medium text-[#DC2626] hover:bg-[#FEF2F2]"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign Out
        </button>
      </section>

      <form onSubmit={handleSave} className="space-y-5">
        <section className="rounded-lg border border-[#E4E4E7] bg-white p-6 space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-[#18181B]">Organization &amp; Display</h3>
            <p className="mt-0.5 text-xs text-[#71717A]">Changes apply immediately across every dashboard and report.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block sm:col-span-2">
              <span className="mb-1 block text-xs font-medium text-[#3F3F46]">Organization Name</span>
              <input value={orgName} onChange={(e) => setOrgName(e.target.value)} className="w-full rounded-md border border-[#E4E4E7] bg-white px-3 py-2 text-sm text-[#18181B] focus:border-[#7655D9]" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-[#3F3F46]">Reporting Currency</span>
              <select value={currency} onChange={(e) => setCurrency(e.target.value as CurrencyCode)} className="w-full rounded-md border border-[#E4E4E7] bg-white px-3 py-2 text-sm text-[#18181B] focus:border-[#7655D9]">
                <option value="USD">USD ($) — US Dollar</option>
                <option value="EUR">EUR (€) — Euro</option>
                <option value="GBP">GBP (£) — British Pound</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-[#3F3F46]">Fiscal Year Start</span>
              <select value={fiscalYearStart} onChange={(e) => setFiscalYearStart(e.target.value)} className="w-full rounded-md border border-[#E4E4E7] bg-white px-3 py-2 text-sm text-[#18181B] focus:border-[#7655D9]">
                <option value="January">January</option>
                <option value="April">April</option>
                <option value="July">July</option>
                <option value="October">October</option>
              </select>
            </label>
          </div>
        </section>

        <section className="rounded-lg border border-[#E4E4E7] bg-white p-6 space-y-5">
          <div>
            <h3 className="text-sm font-semibold text-[#18181B]">Performance Thresholds</h3>
            <p className="mt-0.5 text-xs text-[#71717A]">Automatically classifies branch health across your network.</p>
          </div>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-[#3F3F46]">Optimal EBITDA Margin Target</span>
                <span className="font-mono font-medium text-[#16A34A] tabular-nums">≥ {targetMarginPct}%</span>
              </div>
              <input type="range" min={12} max={30} step={1} value={targetMarginPct} onChange={(e) => setTargetMarginPct(Number(e.target.value))} className="ff-slider w-full" />
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-[#3F3F46]">Watchlist Alert Floor</span>
                <span className="font-mono font-medium text-[#D97706] tabular-nums">&lt; {watchlistMarginPct}% triggers Review</span>
              </div>
              <input type="range" min={6} max={24} step={1} value={watchlistMarginPct} onChange={(e) => setWatchlistMarginPct(Number(e.target.value))} className="ff-slider w-full" />
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-[#3F3F46]">Default Royalty Rate</span>
                <span className="font-mono font-medium text-[#7655D9] tabular-nums">{defaultRoyaltyRate.toFixed(1)}%</span>
              </div>
              <input type="range" min={3} max={12} step={0.5} value={defaultRoyaltyRate} onChange={(e) => setDefaultRoyaltyRate(Number(e.target.value))} className="ff-slider w-full" />
            </div>
          </div>
          <div className="flex justify-end border-t border-[#E4E4E7] pt-4">
            <button type="submit" className="inline-flex items-center gap-1.5 rounded-md bg-[#7655D9] px-4 py-2 text-xs font-medium text-white hover:bg-[#6445C4]">
              <Check className="w-3.5 h-3.5" />
              Save Preferences
            </button>
          </div>
        </section>
      </form>

      <section className="rounded-lg border border-[#E4E4E7] bg-white p-6">
        <h3 className="text-sm font-semibold text-[#18181B]">Workspace Data</h3>
        <p className="mt-0.5 text-xs text-[#71717A]">Export a JSON snapshot or restore the original seeded dataset.</p>
        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          <button onClick={handleBackupJSON} className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-white px-3.5 py-2 text-xs font-medium text-[#18181B] hover:bg-[#F4F4F5]">
            <Download className="w-3.5 h-3.5" />
            Export JSON Backup
          </button>
          {confirmReset ? (
            <div className="inline-flex items-center gap-2">
              <button onClick={() => { resetDemoData(); setConfirmReset(false); }} className="rounded-md bg-[#DC2626] px-3.5 py-2 text-xs font-medium text-white">Confirm Reset</button>
              <button onClick={() => setConfirmReset(false)} className="rounded-md border border-[#E4E4E7] px-3 py-2 text-xs text-[#52525B]">Cancel</button>
            </div>
          ) : (
            <button onClick={() => setConfirmReset(true)} className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-white px-3.5 py-2 text-xs font-medium text-[#71717A] hover:text-[#DC2626]">
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Demo Data
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
