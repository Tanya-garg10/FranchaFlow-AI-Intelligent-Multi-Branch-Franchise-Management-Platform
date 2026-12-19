import React, { useMemo, useState } from 'react';
import { Plus, RefreshCw, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AgreementStatus } from '../types';
import { daysUntil, formatMoney, getAgreementStatus } from '../utils/analytics';
import { AgreementStatusLabel, PageHeader } from './shared';

const INPUT_CLS =
  'w-full rounded-md border border-[#E4E4E7] bg-white px-3 py-2 text-sm text-[#18181B] placeholder-[#A1A1AA] focus:border-[#7655D9]';

export function AgreementsView() {
  const { state, renewAgreement, addAgreement } = useApp();
  const currency = state.settings.currency;

  const [statusFilter, setStatusFilter] = useState<'All' | AgreementStatus>('All');
  const [isAddOpen, setIsAddOpen] = useState(false);

  const [branchId, setBranchId] = useState(state.branches[0]?.id ?? '');
  const [entity, setEntity] = useState('');
  const [territory, setTerritory] = useState('');
  const [startDate, setStartDate] = useState('2026-12-19');
  const [endDate, setEndDate] = useState('2031-12-19');
  const [royaltyRatePct, setRoyaltyRatePct] = useState(String(state.settings.defaultRoyaltyRate));
  const [marketingFeePct, setMarketingFeePct] = useState('2.0');
  const [renewalFee, setRenewalFee] = useState('25000');
  const [autoRenew, setAutoRenew] = useState(true);

  const rows = useMemo(
    () =>
      state.agreements
        .map((agr) => ({ agr, status: getAgreementStatus(agr), daysLeft: daysUntil(agr.endDate) }))
        .filter((r) => (statusFilter === 'All' ? true : r.status === statusFilter))
        .sort((a, b) => a.daysLeft - b.daysLeft),
    [state.agreements, statusFilter]
  );

  const renewalDueCount = state.agreements.filter((a) => getAgreementStatus(a) === 'Renewal Due').length;
  const totalRenewalFees = state.agreements
    .filter((a) => getAgreementStatus(a) !== 'Active')
    .reduce((s, a) => s + a.renewalFee, 0);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!branchId || !entity.trim() || !territory.trim()) return;
    addAgreement({
      branchId,
      franchiseeEntity: entity,
      territory,
      startDate,
      endDate,
      royaltyRatePct: Number(royaltyRatePct) || 6.5,
      marketingFeePct: Number(marketingFeePct) || 2,
      renewalFee: Math.max(0, Number(renewalFee) || 25000),
      autoRenew,
    });
    setEntity('');
    setTerritory('');
    setIsAddOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Agreements"
        description={`${renewalDueCount} renewals due within 120 days · Potential renewal fees ${formatMoney(totalRenewalFees, currency)}`}
        actions={
          <button
            onClick={() => setIsAddOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#7655D9] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#6445C4]"
          >
            <Plus className="w-3.5 h-3.5" />
            New Agreement
          </button>
        }
      />

      <div className="flex items-center rounded-md border border-[#E4E4E7] bg-white p-0.5 w-fit">
        {(['All', 'Renewal Due', 'Active', 'Expired'] as const).map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`rounded px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
              statusFilter === st ? 'bg-[#F3F0FC] text-[#5E3FC2]' : 'text-[#71717A] hover:text-[#18181B]'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-lg border border-[#E4E4E7] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[840px] text-left">
            <thead>
              <tr className="border-b border-[#E4E4E7] bg-[#FAFAF9] text-[11px] font-medium text-[#71717A]">
                <th className="py-2.5 pl-5 pr-3">Agreement</th>
                <th className="py-2.5 px-3">Branch &amp; Entity</th>
                <th className="py-2.5 px-3">Territory</th>
                <th className="py-2.5 px-3">Term End</th>
                <th className="py-2.5 px-3 text-right">Royalty</th>
                <th className="py-2.5 px-3 text-right">Renewal Fee</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 pl-3 pr-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4F4F5] text-[13px]">
              {rows.map(({ agr, status, daysLeft }) => (
                <tr key={agr.id} className="hover:bg-[#FAFAF9]">
                  <td className="py-3 pl-5 pr-3 font-mono text-xs text-[#52525B] tabular-nums">
                    {agr.agreementNumber}
                    <p className="font-sans text-[11px] text-[#A1A1AA]">
                      {agr.autoRenew ? 'Auto-renew' : 'Manual renewal'}
                    </p>
                  </td>
                  <td className="py-3 px-3">
                    <p className="font-medium text-[#18181B]">{agr.branchName}</p>
                    <p className="text-[11px] text-[#71717A]">{agr.franchiseeEntity}</p>
                  </td>
                  <td className="py-3 px-3 text-xs text-[#52525B]">{agr.territory}</td>
                  <td className="py-3 px-3 font-mono text-xs text-[#18181B] tabular-nums">
                    {agr.endDate}
                    <p className="text-[11px] text-[#71717A]">
                      {daysLeft < 0 ? `${Math.abs(daysLeft)}d overdue` : `${daysLeft}d left`}
                    </p>
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-[#52525B] tabular-nums">
                    {(agr.royaltyRate * 100).toFixed(1)}%
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-[#18181B] tabular-nums">
                    {formatMoney(agr.renewalFee, currency)}
                  </td>
                  <td className="py-3 px-3"><AgreementStatusLabel status={status} /></td>
                  <td className="py-3 pl-3 pr-5 text-right">
                    <button
                      onClick={() => renewAgreement(agr.id, 3)}
                      className="inline-flex items-center gap-1 rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1 text-[11px] font-medium text-[#18181B] hover:bg-[#F3F0FC] hover:border-[#DDD6FE] hover:text-[#5E3FC2]"
                    >
                      <RefreshCw className="w-3 h-3" />
                      Renew +3 yrs
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="fixed inset-0 bg-black/30 backdrop-blur-[1px]" onClick={() => setIsAddOpen(false)} />
          <div className="relative z-10 w-full max-w-md rounded-xl border border-[#E4E4E7] bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E4E4E7] pb-3.5">
              <h2 className="text-base font-semibold text-[#18181B]">New Franchise Agreement</h2>
              <button onClick={() => setIsAddOpen(false)} className="text-[#71717A] hover:text-[#18181B]"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleAdd} className="mt-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <label className="block col-span-2">
                  <span className="mb-1 block text-xs font-medium text-[#3F3F46]">Branch</span>
                  <select value={branchId} onChange={(e) => setBranchId(e.target.value)} className={INPUT_CLS}>
                    {state.branches.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </label>
                <label className="block col-span-2">
                  <span className="mb-1 block text-xs font-medium text-[#3F3F46]">Franchisee Legal Entity</span>
                  <input required value={entity} onChange={(e) => setEntity(e.target.value)} placeholder="Metro Hospitality LLC" className={INPUT_CLS} />
                </label>
                <label className="block col-span-2">
                  <span className="mb-1 block text-xs font-medium text-[#3F3F46]">Protected Territory</span>
                  <input required value={territory} onChange={(e) => setTerritory(e.target.value)} placeholder="Downtown District (3mi radius)" className={INPUT_CLS} />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-medium text-[#3F3F46]">Start Date</span>
                  <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className={`${INPUT_CLS} font-mono`} />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-medium text-[#3F3F46]">End Date</span>
                  <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className={`${INPUT_CLS} font-mono`} />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-medium text-[#3F3F46]">Royalty %</span>
                  <input type="number" step={0.5} value={royaltyRatePct} onChange={(e) => setRoyaltyRatePct(e.target.value)} className={`${INPUT_CLS} font-mono`} />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-medium text-[#3F3F46]">Marketing Fee %</span>
                  <input type="number" step={0.5} value={marketingFeePct} onChange={(e) => setMarketingFeePct(e.target.value)} className={`${INPUT_CLS} font-mono`} />
                </label>
                <label className="block col-span-2">
                  <span className="mb-1 block text-xs font-medium text-[#3F3F46]">Renewal Fee (USD)</span>
                  <input type="number" min={0} step={1000} value={renewalFee} onChange={(e) => setRenewalFee(e.target.value)} className={`${INPUT_CLS} font-mono`} />
                </label>
                <label className="col-span-2 flex items-center gap-2 text-xs text-[#3F3F46]">
                  <input type="checkbox" checked={autoRenew} onChange={(e) => setAutoRenew(e.target.checked)} className="rounded border-[#E4E4E7] accent-[#7655D9]" />
                  Enable automatic renewal clause
                </label>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-[#E4E4E7]">
                <button type="button" onClick={() => setIsAddOpen(false)} className="rounded-md border border-[#E4E4E7] px-3 py-1.5 text-xs text-[#52525B]">Cancel</button>
                <button type="submit" className="rounded-md bg-[#7655D9] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#6445C4]">Create Agreement</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
