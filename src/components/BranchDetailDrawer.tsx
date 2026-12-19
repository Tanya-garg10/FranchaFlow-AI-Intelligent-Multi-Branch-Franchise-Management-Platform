import React, { useMemo, useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { X, Trash2, Check } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BranchStatus } from '../types';
import { formatMoney, formatNumber, formatPct, summarizeBranch } from '../utils/analytics';
import { BranchMedia, BranchStatusLabel } from './shared';

export function BranchDetailDrawer() {
  const {
    state,
    timeRange,
    selectedBranchId,
    setSelectedBranchId,
    updateBranch,
    updateBranchTargetMultiplier,
    deleteBranch,
    setSelectedTransactionId,
  } = useApp();

  const branch = state.branches.find((b) => b.id === selectedBranchId) ?? null;
  const currency = state.settings.currency;

  const [editManager, setEditManager] = useState('');
  const [editStatus, setEditStatus] = useState<BranchStatus>('optimal');
  const [editRoyaltyPct, setEditRoyaltyPct] = useState('6.5');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (branch) {
      setEditManager(branch.manager);
      setEditStatus(branch.status);
      setEditRoyaltyPct((branch.royaltyRate * 100).toFixed(1));
      setConfirmDelete(false);
    }
  }, [branch]);

  const summary = useMemo(
    () => (branch ? summarizeBranch(branch, timeRange) : null),
    [branch, timeRange]
  );

  const chartData = useMemo(
    () =>
      branch
        ? branch.monthly.map((m) => ({
            month: m.month,
            revenue: m.revenue,
            expenses: m.cogs + m.labor + m.rent + m.otherOpex,
          }))
        : [],
    [branch]
  );

  const branchTxs = useMemo(
    () => (branch ? state.transactions.filter((t) => t.branchId === branch.id).slice(0, 6) : []),
    [branch, state.transactions]
  );

  const handleSaveDetails = (e: React.FormEvent) => {
    e.preventDefault();
    if (!branch) return;
    updateBranch(branch.id, {
      manager: editManager.trim() || branch.manager,
      status: editStatus,
      royaltyRate: Math.min(0.15, Math.max(0.01, Number(editRoyaltyPct) / 100 || branch.royaltyRate)),
    });
  };

  return (
    <AnimatePresence>
      {branch && summary && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={`${branch.name} details`}>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 bg-black/25 backdrop-blur-[1px]"
            onClick={() => setSelectedBranchId(null)}
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex h-full w-full max-w-xl flex-col border-l border-[#E4E4E7] bg-white shadow-xl overflow-hidden"
          >
            <div className="flex items-center justify-between gap-4 border-b border-[#E4E4E7] px-6 py-4 shrink-0">
              <div className="min-w-0">
                <p className="font-mono text-[11px] text-[#71717A]">{branch.code} · {branch.region}</p>
                <h2 className="truncate text-base font-semibold text-[#18181B]">{branch.name}</h2>
              </div>
              <button onClick={() => setSelectedBranchId(null)} aria-label="Close branch drawer" className="rounded-md p-1.5 text-[#71717A] hover:bg-[#F4F4F5] hover:text-[#18181B]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto">
              <BranchMedia branch={branch} className="aspect-[21/9] w-full" />

              <div className="space-y-6 p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <BranchStatusLabel status={branch.status} />
                  <p className="text-xs text-[#71717A]">
                    {branch.sqft.toLocaleString()} sq ft · {branch.staffCount} staff · Opened {branch.openedDate}
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-y border-[#E4E4E7] py-4">
                  <div>
                    <p className="text-[11px] text-[#71717A]">{timeRange} Revenue</p>
                    <p className="mt-1 font-mono text-sm font-semibold text-[#18181B] tabular-nums">
                      {formatMoney(summary.revenue, currency, { compact: true })}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#71717A]">Net EBITDA</p>
                    <p className="mt-1 font-mono text-sm font-semibold text-[#18181B] tabular-nums">
                      {formatMoney(summary.ebitda, currency, { compact: true })}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#71717A]">Margin</p>
                    <p className="mt-1 font-mono text-sm font-semibold text-[#7655D9] tabular-nums">
                      {summary.marginPct.toFixed(1)}%
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#71717A]">Growth</p>
                    <p className={`mt-1 font-mono text-sm font-semibold tabular-nums ${summary.revenueGrowthPct >= 0 ? 'text-[#16A34A]' : 'text-[#DC2626]'}`}>
                      {formatPct(summary.revenueGrowthPct, true)}
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-semibold text-[#18181B] mb-2.5">12-Month Revenue vs. Costs</h3>
                  <div className="h-[180px] w-full rounded-lg border border-[#E4E4E7] bg-[#FAFAF9] p-3">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData} margin={{ top: 4, right: 6, left: -12, bottom: 0 }}>
                        <defs>
                          <linearGradient id="brLightRev" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#7655D9" stopOpacity={0.2} />
                            <stop offset="100%" stopColor="#7655D9" stopOpacity={0.01} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid stroke="#E4E4E7" strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#71717A', fontSize: 10 }} />
                        <YAxis axisLine={false} tickLine={false} tickFormatter={(v) => formatMoney(v, currency, { compact: true })} tick={{ fill: '#71717A', fontSize: 10, fontFamily: 'IBM Plex Mono' }} />
                        <Tooltip
                          content={({ active, payload, label }) => {
                            if (!active || !payload?.length) return null;
                            const d = payload[0].payload;
                            return (
                              <div className="rounded-md border border-[#E4E4E7] bg-white p-2 text-xs shadow-sm">
                                <p className="font-medium text-[#18181B]">{label} 2026</p>
                                <p className="font-mono text-[#7655D9] tabular-nums">Rev: {formatMoney(d.revenue, currency, { compact: true })}</p>
                                <p className="font-mono text-[#71717A] tabular-nums">Cost: {formatMoney(d.expenses, currency, { compact: true })}</p>
                              </div>
                            );
                          }}
                        />
                        <Area type="monotone" dataKey="revenue" stroke="#7655D9" strokeWidth={1.8} fill="url(#brLightRev)" />
                        <Area type="monotone" dataKey="expenses" stroke="#A1A1AA" strokeWidth={1.3} fill="transparent" strokeDasharray="3 3" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-semibold text-[#18181B] mb-2">Profit &amp; Loss ({timeRange})</h3>
                  <div className="divide-y divide-[#F4F4F5] text-[13px]">
                    {[
                      ['Gross Sales', summary.revenue, 'text-[#18181B] font-medium'],
                      ['Cost of Goods Sold', -summary.cogs, 'text-[#52525B]'],
                      ['Store Payroll', -summary.labor, 'text-[#52525B]'],
                      ['Base Lease & CAM', -summary.rent, 'text-[#52525B]'],
                      ['Other OpEx', -summary.otherOpex, 'text-[#52525B]'],
                      ['Estimated Royalty Due', summary.royalty, 'text-[#7655D9]'],
                      ['Orders Processed', summary.orders, 'text-[#52525B]'],
                    ].map(([label, val, cls]) => (
                      <div key={label as string} className="flex items-center justify-between py-2">
                        <span className="text-[#71717A]">{label}</span>
                        <span className={`font-mono tabular-nums ${cls}`}>
                          {label === 'Orders Processed'
                            ? formatNumber(val as number)
                            : formatMoney(val as number, currency)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t border-[#E4E4E7] pt-5">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-xs font-semibold text-[#18181B]">Governance Controls</h3>
                    <button onClick={() => updateBranchTargetMultiplier(branch.id, 0.98)} className="text-xs font-medium text-[#7655D9] hover:text-[#5E3FC2]">
                      Re-baseline target
                    </button>
                  </div>
                  <form onSubmit={handleSaveDetails} className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <label className="block sm:col-span-2">
                        <span className="mb-1 block text-[11px] text-[#71717A]">General Manager</span>
                        <input value={editManager} onChange={(e) => setEditManager(e.target.value)} className="w-full rounded-md border border-[#E4E4E7] bg-white px-3 py-1.5 text-xs text-[#18181B] focus:border-[#7655D9]" />
                      </label>
                      <label className="block">
                        <span className="mb-1 block text-[11px] text-[#71717A]">Royalty %</span>
                        <input type="number" step={0.5} min={1} max={15} value={editRoyaltyPct} onChange={(e) => setEditRoyaltyPct(e.target.value)} className="w-full rounded-md border border-[#E4E4E7] bg-white px-3 py-1.5 font-mono text-xs text-[#18181B] tabular-nums focus:border-[#7655D9]" />
                      </label>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <div className="flex items-center rounded-md border border-[#E4E4E7] bg-[#FAFAF9] p-0.5">
                        {(['optimal', 'watchlist', 'review'] as BranchStatus[]).map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => setEditStatus(st)}
                            className={`rounded px-2.5 py-1 text-[11px] font-medium capitalize transition-colors ${
                              editStatus === st ? 'bg-white text-[#18181B] shadow-sm' : 'text-[#71717A]'
                            }`}
                          >
                            {st === 'review' ? 'Review' : st}
                          </button>
                        ))}
                      </div>
                      <button type="submit" className="inline-flex items-center gap-1.5 rounded-md bg-[#7655D9] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#6445C4]">
                        <Check className="w-3.5 h-3.5" />
                        Save
                      </button>
                    </div>
                  </form>
                </div>

                <div className="border-t border-[#E4E4E7] pt-5">
                  <h3 className="text-xs font-semibold text-[#18181B] mb-2">Recent Branch Transactions</h3>
                  {branchTxs.length === 0 ? (
                    <p className="text-xs text-[#71717A]">No transactions recorded yet.</p>
                  ) : (
                    <div className="divide-y divide-[#F4F4F5]">
                      {branchTxs.map((tx) => (
                        <button
                          key={tx.id}
                          onClick={() => {
                            setSelectedBranchId(null);
                            setSelectedTransactionId(tx.id);
                          }}
                          className="flex w-full items-center justify-between gap-3 py-2.5 text-left hover:bg-[#FAFAF9]"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-xs font-medium text-[#18181B]">{tx.counterparty}</p>
                            <p className="font-mono text-[11px] text-[#71717A]">{tx.date} · {tx.type}</p>
                          </div>
                          <span className="font-mono text-xs text-[#18181B] tabular-nums shrink-0">
                            {formatMoney(tx.amount, currency, { signed: true })}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="border-t border-[#E4E4E7] pt-4">
                  {confirmDelete ? (
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs text-[#DC2626]">Remove this branch permanently?</span>
                      <div className="flex items-center gap-2">
                        <button onClick={() => setConfirmDelete(false)} className="rounded-md border border-[#E4E4E7] px-3 py-1.5 text-xs text-[#52525B]">Cancel</button>
                        <button onClick={() => deleteBranch(branch.id)} className="rounded-md bg-[#DC2626] px-3 py-1.5 text-xs font-medium text-white">Remove</button>
                      </div>
                    </div>
                  ) : (
                    <button onClick={() => setConfirmDelete(true)} className="inline-flex items-center gap-1.5 text-xs text-[#71717A] hover:text-[#DC2626]">
                      <Trash2 className="w-3.5 h-3.5" />
                      Remove branch from network
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
