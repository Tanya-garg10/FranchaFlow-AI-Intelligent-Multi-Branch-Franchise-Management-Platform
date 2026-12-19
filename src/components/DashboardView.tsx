import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import {
  ArrowUpRight,
  ArrowDownRight,
  ChevronRight,
  AlertTriangle,
  FileText,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Region, TimeRange } from '../types';
import {
  aggregateMonthlySeries,
  daysUntil,
  filterBranchesByRegion,
  formatMoney,
  formatNumber,
  formatPct,
  getAgreementStatus,
  getInventoryStatus,
  summarizeBranch,
} from '../utils/analytics';
import { BranchStatusLabel, StatusBadge, TxStatusLabel } from './shared';

export function DashboardView() {
  const {
    user,
    state,
    timeRange,
    setTimeRange,
    region,
    setRegion,
    setSelectedBranchId,
    setSelectedTransactionId,
  } = useApp();

  const currency = state.settings.currency;
  const firstName = user?.name.split(' ')[0] || 'there';

  const filteredBranches = useMemo(
    () => filterBranchesByRegion(state.branches, region),
    [state.branches, region]
  );

  const monthlySeries = useMemo(
    () => aggregateMonthlySeries(filteredBranches, timeRange),
    [filteredBranches, timeRange]
  );

  const kpis = useMemo(() => {
    let revenue = 0;
    let prevRevenue = 0;
    let totalSales = 0;
    for (const b of filteredBranches) {
      const s = summarizeBranch(b, timeRange);
      revenue += s.revenue;
      prevRevenue += s.prevRevenue;
      totalSales += s.orders;
    }
    const growthPct = prevRevenue > 0 ? ((revenue - prevRevenue) / prevRevenue) * 100 : 0;
    const pendingRoyalties = state.invoices
      .filter((i) => (region === 'All Regions' ? true : i.region === region))
      .filter((i) => i.status !== 'Settled')
      .reduce((a, i) => a + i.amountDue, 0);
    const pendingCount = state.invoices
      .filter((i) => (region === 'All Regions' ? true : i.region === region))
      .filter((i) => i.status !== 'Settled').length;

    return {
      revenue,
      growthPct,
      activeBranches: filteredBranches.length,
      totalSales,
      pendingRoyalties,
      pendingCount,
    };
  }, [filteredBranches, state.invoices, region, timeRange]);

  const branchRows = useMemo(
    () =>
      [...filteredBranches]
        .map((branch) => ({ branch, summary: summarizeBranch(branch, timeRange) }))
        .sort((a, b) => b.summary.revenue - a.summary.revenue),
    [filteredBranches, timeRange]
  );

  const recentTxs = useMemo(
    () =>
      state.transactions
        .filter((t) => (region === 'All Regions' ? true : t.region === region))
        .slice(0, 5),
    [state.transactions, region]
  );

  const inventoryAlerts = useMemo(
    () =>
      state.inventory
        .filter((i) => (region === 'All Regions' ? true : i.region === region))
        .filter((i) => getInventoryStatus(i) !== 'Healthy')
        .slice(0, 4),
    [state.inventory, region]
  );

  const agreementReminders = useMemo(
    () =>
      state.agreements
        .filter((a) => (region === 'All Regions' ? true : a.region === region))
        .filter((a) => getAgreementStatus(a) !== 'Active')
        .sort((a, b) => daysUntil(a.endDate) - daysUntil(b.endDate))
        .slice(0, 4),
    [state.agreements, region]
  );

  return (
    <div className="space-y-6">
      {/* Greeting + Controls */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#18181B]">
            Good morning, {firstName}
          </h2>
          <p className="mt-1 text-[13px] text-[#71717A]">
            Here&apos;s what&apos;s happening across your franchise network.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center rounded-md border border-[#E4E4E7] bg-white p-0.5">
            {(['All Regions', 'North America', 'EMEA', 'APAC'] as Region[]).map((r) => (
              <button
                key={r}
                onClick={() => setRegion(r)}
                className={`rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  region === r ? 'bg-[#F4F4F5] text-[#18181B]' : 'text-[#71717A] hover:text-[#18181B]'
                }`}
              >
                {r === 'All Regions' ? 'All' : r === 'North America' ? 'N. America' : r}
              </button>
            ))}
          </div>

          <div className="flex items-center rounded-md border border-[#E4E4E7] bg-white p-0.5">
            {(['30D', '90D', '12M'] as TimeRange[]).map((rng) => (
              <button
                key={rng}
                onClick={() => setTimeRange(rng)}
                className={`rounded px-2.5 py-1 font-mono text-xs font-medium transition-colors ${
                  timeRange === rng ? 'bg-[#F3F0FC] text-[#5E3FC2]' : 'text-[#71717A] hover:text-[#18181B]'
                }`}
              >
                {rng}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* KPI Row */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-lg border border-[#E4E4E7] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#71717A]">Total Revenue</span>
            <span
              className={`inline-flex items-center gap-0.5 font-mono text-[11px] font-medium tabular-nums ${
                kpis.growthPct >= 0 ? 'text-[#16A34A]' : 'text-[#DC2626]'
              }`}
            >
              {kpis.growthPct >= 0 ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
              {formatPct(Math.abs(kpis.growthPct))}
            </span>
          </div>
          <p className="mt-2.5 font-mono text-2xl font-semibold text-[#18181B] tabular-nums">
            {formatMoney(kpis.revenue, currency, { compact: true })}
          </p>
          <p className="mt-1 text-[11px] text-[#71717A]">Trailing {timeRange} period</p>
        </div>

        <div className="rounded-lg border border-[#E4E4E7] bg-white p-5">
          <span className="text-xs font-medium text-[#71717A]">Active Branches</span>
          <p className="mt-2.5 font-mono text-2xl font-semibold text-[#18181B] tabular-nums">
            {kpis.activeBranches}
          </p>
          <p className="mt-1 text-[11px] text-[#71717A]">
            {filteredBranches.filter((b) => b.status === 'optimal').length} meeting margin target
          </p>
        </div>

        <div className="rounded-lg border border-[#E4E4E7] bg-white p-5">
          <span className="text-xs font-medium text-[#71717A]">Total Sales</span>
          <p className="mt-2.5 font-mono text-2xl font-semibold text-[#18181B] tabular-nums">
            {formatNumber(kpis.totalSales)}
          </p>
          <p className="mt-1 text-[11px] text-[#71717A]">
            Orders across {region === 'All Regions' ? 'all regions' : region}
          </p>
        </div>

        <div className="rounded-lg border border-[#E4E4E7] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#71717A]">Pending Royalties</span>
            <Link to="/app/royalties" className="text-[11px] font-medium text-[#7655D9] hover:text-[#5E3FC2]">
              View
            </Link>
          </div>
          <p className="mt-2.5 font-mono text-2xl font-semibold text-[#18181B] tabular-nums">
            {formatMoney(kpis.pendingRoyalties, currency, { compact: true })}
          </p>
          <p className="mt-1 text-[11px] text-[#71717A]">
            {kpis.pendingCount} open {kpis.pendingCount === 1 ? 'invoice' : 'invoices'}
          </p>
        </div>
      </section>

      {/* Revenue Over Time Chart */}
      <section className="rounded-lg border border-[#E4E4E7] bg-white p-5 sm:p-6">
        <div className="flex items-center justify-between gap-4 pb-5">
          <div>
            <h3 className="text-sm font-semibold text-[#18181B]">Revenue over time</h3>
            <p className="mt-0.5 text-xs text-[#71717A]">
              Actual gross sales versus target benchmark ({timeRange})
            </p>
          </div>
          <Link to="/app/reports" className="inline-flex items-center gap-1 text-xs font-medium text-[#7655D9] hover:text-[#5E3FC2] whitespace-nowrap">
            Open reports
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="h-[270px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={monthlySeries} margin={{ top: 6, right: 12, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="dashRevGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#7655D9" stopOpacity={0.16} />
                  <stop offset="100%" stopColor="#7655D9" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#F4F4F5" vertical={false} />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#71717A', fontSize: 11 }} />
              <YAxis axisLine={false} tickLine={false} width={62} tickFormatter={(v) => formatMoney(v, currency, { compact: true })} tick={{ fill: '#71717A', fontSize: 11, fontFamily: 'IBM Plex Mono' }} />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (!active || !payload?.length) return null;
                  const d = payload[0].payload;
                  return (
                    <div className="rounded-md border border-[#E4E4E7] bg-white p-3 text-xs shadow-md">
                      <p className="font-semibold text-[#18181B]">{label} 2026</p>
                      <div className="mt-1.5 space-y-1 font-mono tabular-nums">
                        <p className="text-[#7655D9]">Revenue: {formatMoney(d.revenue, currency, { compact: true })}</p>
                        <p className="text-[#71717A]">Target: {formatMoney(d.target, currency, { compact: true })}</p>
                        <p className="text-[#16A34A]">EBITDA: {d.marginPct.toFixed(1)}%</p>
                      </div>
                    </div>
                  );
                }}
              />
              <Area type="monotone" dataKey="target" stroke="#D4D4D8" strokeWidth={1.3} strokeDasharray="4 4" fill="transparent" />
              <Area type="monotone" dataKey="revenue" stroke="#7655D9" strokeWidth={2} fill="url(#dashRevGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Branch Performance Table */}
      <section className="overflow-hidden rounded-lg border border-[#E4E4E7] bg-white">
        <div className="flex items-center justify-between gap-4 border-b border-[#E4E4E7] px-5 py-4">
          <div>
            <h3 className="text-sm font-semibold text-[#18181B]">Branch performance</h3>
            <p className="mt-0.5 text-xs text-[#71717A]">Click any branch to inspect full P&amp;L and governance details</p>
          </div>
          <Link to="/app/branches" className="inline-flex items-center gap-1 text-xs font-medium text-[#7655D9] hover:text-[#5E3FC2] whitespace-nowrap">
            Manage branches
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left">
            <thead>
              <tr className="border-b border-[#E4E4E7] bg-[#FAFAF9] text-[11px] font-medium text-[#71717A]">
                <th className="py-2.5 pl-5 pr-3">Branch</th>
                <th className="py-2.5 px-3">Manager</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Revenue</th>
                <th className="py-2.5 px-3 text-right">Margin</th>
                <th className="py-2.5 pl-3 pr-5 text-right">Growth</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4F4F5] text-[13px]">
              {branchRows.slice(0, 6).map(({ branch, summary }) => (
                <tr
                  key={branch.id}
                  onClick={() => setSelectedBranchId(branch.id)}
                  className="cursor-pointer transition-colors hover:bg-[#FAFAF9]"
                >
                  <td className="py-3 pl-5 pr-3">
                    <p className="font-medium text-[#18181B]">{branch.name}</p>
                    <p className="text-[11px] text-[#71717A]">{branch.city} · {branch.region}</p>
                  </td>
                  <td className="py-3 px-3 text-[#52525B]">{branch.manager}</td>
                  <td className="py-3 px-3"><BranchStatusLabel status={branch.status} /></td>
                  <td className="py-3 px-3 text-right font-mono text-[#18181B] tabular-nums">
                    {formatMoney(summary.revenue, currency, { compact: true })}
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-[#52525B] tabular-nums">
                    {summary.marginPct.toFixed(1)}%
                  </td>
                  <td className={`py-3 pl-3 pr-5 text-right font-mono tabular-nums ${summary.revenueGrowthPct >= 0 ? 'text-[#16A34A]' : 'text-[#DC2626]'}`}>
                    {formatPct(summary.revenueGrowthPct, true)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Bottom 3 Panels: Recent Transactions + Inventory Alerts + Agreement Renewals */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Recent Transactions */}
        <section className="xl:col-span-6 overflow-hidden rounded-lg border border-[#E4E4E7] bg-white">
          <div className="flex items-center justify-between border-b border-[#E4E4E7] px-5 py-3.5">
            <h3 className="text-sm font-semibold text-[#18181B]">Recent transactions</h3>
            <Link to="/app/sales" className="text-xs font-medium text-[#7655D9] hover:text-[#5E3FC2]">
              View all
            </Link>
          </div>
          <div className="divide-y divide-[#F4F4F5]">
            {recentTxs.map((tx) => (
              <button
                key={tx.id}
                onClick={() => setSelectedTransactionId(tx.id)}
                className="flex w-full items-center justify-between gap-3 px-5 py-3 text-left transition-colors hover:bg-[#FAFAF9]"
              >
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-medium text-[#18181B]">{tx.counterparty}</p>
                  <p className="text-[11px] text-[#71717A]">{tx.branchName} · {tx.date}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <TxStatusLabel status={tx.status} />
                  <span className="font-mono text-xs font-medium text-[#18181B] tabular-nums">
                    {formatMoney(tx.amount, currency, { signed: true })}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Inventory Alerts */}
        <section className="xl:col-span-3 overflow-hidden rounded-lg border border-[#E4E4E7] bg-white flex flex-col">
          <div className="flex items-center justify-between border-b border-[#E4E4E7] px-5 py-3.5">
            <h3 className="text-sm font-semibold text-[#18181B]">Inventory alerts</h3>
            <Link to="/app/inventory" className="text-xs font-medium text-[#7655D9] hover:text-[#5E3FC2]">
              Manage
            </Link>
          </div>
          <div className="divide-y divide-[#F4F4F5] flex-1">
            {inventoryAlerts.length === 0 ? (
              <p className="px-5 py-8 text-center text-xs text-[#71717A]">All SKUs above reorder thresholds.</p>
            ) : (
              inventoryAlerts.map((item) => {
                const st = getInventoryStatus(item);
                return (
                  <Link
                    key={item.id}
                    to="/app/inventory"
                    className="block px-5 py-3 transition-colors hover:bg-[#FAFAF9]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-medium text-[#18181B]">{item.name}</p>
                      <StatusBadge tone={st === 'Critical' ? 'danger' : 'warning'}>{st}</StatusBadge>
                    </div>
                    <p className="mt-1 flex items-center gap-1.5 text-[11px] text-[#71717A]">
                      <AlertTriangle className="w-3 h-3 text-[#D97706] shrink-0" />
                      {item.onHand} / {item.reorderPoint} {item.unit} · {item.branchName}
                    </p>
                  </Link>
                );
              })
            )}
          </div>
        </section>

        {/* Agreement Renewal Reminders */}
        <section className="xl:col-span-3 overflow-hidden rounded-lg border border-[#E4E4E7] bg-white flex flex-col">
          <div className="flex items-center justify-between border-b border-[#E4E4E7] px-5 py-3.5">
            <h3 className="text-sm font-semibold text-[#18181B]">Renewal reminders</h3>
            <Link to="/app/agreements" className="text-xs font-medium text-[#7655D9] hover:text-[#5E3FC2]">
              View
            </Link>
          </div>
          <div className="divide-y divide-[#F4F4F5] flex-1">
            {agreementReminders.length === 0 ? (
              <p className="px-5 py-8 text-center text-xs text-[#71717A]">No agreements due within 120 days.</p>
            ) : (
              agreementReminders.map((agr) => {
                const days = daysUntil(agr.endDate);
                return (
                  <Link
                    key={agr.id}
                    to="/app/agreements"
                    className="block px-5 py-3 transition-colors hover:bg-[#FAFAF9]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-medium text-[#18181B]">{agr.branchName}</p>
                      <StatusBadge tone={days < 45 ? 'danger' : 'warning'}>
                        {days < 0 ? 'Expired' : `${days}d`}
                      </StatusBadge>
                    </div>
                    <p className="mt-1 flex items-center gap-1.5 text-[11px] text-[#71717A]">
                      <FileText className="w-3 h-3 text-[#7655D9] shrink-0" />
                      {agr.agreementNumber} · ends {agr.endDate}
                    </p>
                  </Link>
                );
              })
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
