import React, { useMemo, useState } from 'react';
import {
  Search,
  LayoutGrid,
  List,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BranchStatus, Region, TimeRange } from '../types';
import {
  filterBranchesByRegion,
  formatMoney,
  formatNumber,
  formatPct,
  summarizeBranch,
} from '../utils/analytics';
import { BranchMedia, BranchStatusLabel, PageHeader, Sparkline } from './shared';

type SortKey = 'revenue' | 'margin' | 'growth' | 'attainment';

export function BranchesView() {
  const {
    state,
    timeRange,
    setTimeRange,
    region,
    setRegion,
    setSelectedBranchId,
    setIsAddBranchOpen,
  } = useApp();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | BranchStatus>('all');
  const [sortKey, setSortKey] = useState<SortKey>('revenue');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  const currency = state.settings.currency;

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return filterBranchesByRegion(state.branches, region)
      .filter((b) => (statusFilter === 'all' ? true : b.status === statusFilter))
      .filter((b) =>
        !q
          ? true
          : b.name.toLowerCase().includes(q) ||
            b.city.toLowerCase().includes(q) ||
            b.country.toLowerCase().includes(q) ||
            b.manager.toLowerCase().includes(q) ||
            b.code.toLowerCase().includes(q)
      )
      .map((branch) => ({ branch, summary: summarizeBranch(branch, timeRange) }))
      .sort((a, b) => {
        if (sortKey === 'margin') return b.summary.marginPct - a.summary.marginPct;
        if (sortKey === 'growth') return b.summary.revenueGrowthPct - a.summary.revenueGrowthPct;
        if (sortKey === 'attainment') return b.summary.targetAttainmentPct - a.summary.targetAttainmentPct;
        return b.summary.revenue - a.summary.revenue;
      });
  }, [state.branches, region, statusFilter, query, timeRange, sortKey]);

  const counts = useMemo(() => {
    const scoped = filterBranchesByRegion(state.branches, region);
    return {
      all: scoped.length,
      optimal: scoped.filter((b) => b.status === 'optimal').length,
      watchlist: scoped.filter((b) => b.status === 'watchlist').length,
      review: scoped.filter((b) => b.status === 'review').length,
    };
  }, [state.branches, region]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Branches"
        description={`${counts.optimal} optimal · ${counts.watchlist} watchlist · ${counts.review} needs review`}
        actions={
          <button
            onClick={() => setIsAddBranchOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#7655D9] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#6445C4] whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Branch
          </button>
        }
      />

      {/* Toolbar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#71717A]" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search branch, city, or manager…"
              className="w-full rounded-md border border-[#E4E4E7] bg-white py-1.5 pl-9 pr-3 text-xs text-[#18181B] placeholder-[#A1A1AA] focus:border-[#7655D9]"
            />
          </div>

          <div className="flex items-center rounded-md border border-[#E4E4E7] bg-white p-0.5">
            {([
              ['all', `All (${counts.all})`],
              ['optimal', 'Optimal'],
              ['watchlist', 'Watchlist'],
              ['review', 'Review'],
            ] as ['all' | BranchStatus, string][]).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setStatusFilter(key)}
                className={`rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  statusFilter === key ? 'bg-[#F4F4F5] text-[#18181B]' : 'text-[#71717A] hover:text-[#18181B]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by region"
            value={region}
            onChange={(e) => setRegion(e.target.value as Region)}
            className="rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-xs text-[#18181B] focus:border-[#7655D9]"
          >
            <option value="All Regions">All Regions</option>
            <option value="North America">North America</option>
            <option value="EMEA">EMEA</option>
            <option value="APAC">APAC</option>
          </select>

          <select
            aria-label="Timeframe"
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value as TimeRange)}
            className="rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1.5 font-mono text-xs text-[#18181B] focus:border-[#7655D9]"
          >
            <option value="30D">30D</option>
            <option value="90D">90D</option>
            <option value="12M">12M</option>
          </select>

          <select
            aria-label="Sort branches by"
            value={sortKey}
            onChange={(e) => setSortKey(e.target.value as SortKey)}
            className="rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-xs text-[#18181B] focus:border-[#7655D9]"
          >
            <option value="revenue">Sort: Revenue</option>
            <option value="margin">Sort: EBITDA Margin</option>
            <option value="growth">Sort: Growth Rate</option>
            <option value="attainment">Sort: Plan Attainment</option>
          </select>

          <div className="flex items-center rounded-md border border-[#E4E4E7] bg-white p-0.5">
            <button
              onClick={() => setViewMode('grid')}
              aria-label="Card grid view"
              className={`rounded p-1.5 transition-colors ${viewMode === 'grid' ? 'bg-[#F4F4F5] text-[#18181B]' : 'text-[#71717A] hover:text-[#18181B]'}`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              aria-label="Table view"
              className={`rounded p-1.5 transition-colors ${viewMode === 'table' ? 'bg-[#F4F4F5] text-[#18181B]' : 'text-[#71717A] hover:text-[#18181B]'}`}
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {rows.length === 0 ? (
        <div className="rounded-lg border border-[#E4E4E7] bg-white p-12 text-center">
          <p className="text-sm font-semibold text-[#18181B]">No branches match your filters</p>
          <p className="mt-1 text-xs text-[#71717A]">Adjust search terms or add a new branch.</p>
          <div className="mt-4 flex justify-center gap-2">
            <button
              onClick={() => {
                setQuery('');
                setStatusFilter('all');
                setRegion('All Regions');
              }}
              className="rounded-md border border-[#E4E4E7] px-3.5 py-1.5 text-xs font-medium text-[#52525B] hover:bg-[#F4F4F5]"
            >
              Clear Filters
            </button>
            <button
              onClick={() => setIsAddBranchOpen(true)}
              className="rounded-md bg-[#7655D9] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#6445C4]"
            >
              Add Branch
            </button>
          </div>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
          {rows.map(({ branch, summary }) => {
            const attainmentClamped = Math.min(100, Math.max(0, summary.targetAttainmentPct));
            const barColor =
              branch.status === 'optimal'
                ? '#7655D9'
                : branch.status === 'watchlist'
                ? '#D97706'
                : '#DC2626';

            return (
              <article
                key={branch.id}
                onClick={() => setSelectedBranchId(branch.id)}
                className="group flex cursor-pointer flex-col overflow-hidden rounded-lg border border-[#E4E4E7] bg-white transition-all duration-150 hover:border-[#D4D4D8] hover:shadow-sm"
              >
                <BranchMedia branch={branch} className="aspect-[16/9] w-full" />

                <div className="flex flex-1 flex-col p-4">
                  <h3 className="truncate text-[14px] font-semibold text-[#18181B]">
                    {branch.name}
                  </h3>
                  <p className="mt-0.5 truncate text-xs text-[#71717A]">
                    {branch.city} · {branch.manager}
                  </p>

                  <div className="mt-3 flex items-center justify-between gap-2">
                    <BranchStatusLabel status={branch.status} />
                    <span
                      className={`inline-flex items-center gap-0.5 font-mono text-xs font-medium tabular-nums ${
                        summary.revenueGrowthPct >= 0 ? 'text-[#16A34A]' : 'text-[#DC2626]'
                      }`}
                    >
                      {summary.revenueGrowthPct >= 0 ? (
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      ) : (
                        <ArrowDownRight className="w-3.5 h-3.5" />
                      )}
                      {formatPct(Math.abs(summary.revenueGrowthPct))}
                    </span>
                  </div>

                  <div className="mt-4 flex items-end justify-between gap-3 border-t border-[#F4F4F5] pt-3.5">
                    <div>
                      <p className="text-[11px] text-[#71717A]">{timeRange} Revenue</p>
                      <p className="mt-0.5 font-mono text-lg font-semibold text-[#18181B] tabular-nums">
                        {formatMoney(summary.revenue, currency, { compact: true })}
                      </p>
                    </div>
                    <div className="w-20 shrink-0">
                      <Sparkline
                        data={branch.monthly.slice(-6).map((m) => m.revenue)}
                        color={barColor}
                        height={28}
                      />
                    </div>
                  </div>

                  <div className="mt-3.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-[#71717A]">Plan attainment</span>
                      <span className="font-mono text-[#18181B] tabular-nums">
                        {summary.targetAttainmentPct.toFixed(1)}%
                      </span>
                    </div>
                    <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-[#F4F4F5]">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${attainmentClamped}%`, backgroundColor: barColor }}
                      />
                    </div>
                  </div>

                  <div className="mt-3.5 flex items-center justify-between border-t border-[#F4F4F5] pt-2.5 text-[11px] text-[#71717A]">
                    <span>
                      EBITDA <span className="font-mono text-[#18181B] tabular-nums">{summary.marginPct.toFixed(1)}%</span>
                    </span>
                    <span>
                      Orders <span className="font-mono text-[#18181B] tabular-nums">{formatNumber(summary.orders)}</span>
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-[#E4E4E7] bg-white">
          <table className="w-full min-w-[780px] text-left">
            <thead>
              <tr className="border-b border-[#E4E4E7] bg-[#FAFAF9] text-[11px] font-medium text-[#71717A]">
                <th className="py-2.5 pl-5 pr-3">Branch</th>
                <th className="py-2.5 px-3">Manager</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Revenue ({timeRange})</th>
                <th className="py-2.5 px-3 text-right">EBITDA</th>
                <th className="py-2.5 px-3 text-right">Margin</th>
                <th className="py-2.5 px-3 text-right">Growth</th>
                <th className="py-2.5 pl-3 pr-5 text-right">Plan %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4F4F5] text-[13px]">
              {rows.map(({ branch, summary }) => (
                <tr
                  key={branch.id}
                  onClick={() => setSelectedBranchId(branch.id)}
                  className="cursor-pointer transition-colors hover:bg-[#FAFAF9]"
                >
                  <td className="py-3 pl-5 pr-3">
                    <p className="font-medium text-[#18181B]">{branch.name}</p>
                    <p className="font-mono text-[11px] text-[#71717A]">{branch.code} · {branch.city}</p>
                  </td>
                  <td className="py-3 px-3 text-[#52525B]">{branch.manager}</td>
                  <td className="py-3 px-3"><BranchStatusLabel status={branch.status} /></td>
                  <td className="py-3 px-3 text-right font-mono text-[#18181B] tabular-nums">
                    {formatMoney(summary.revenue, currency, { compact: true })}
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-[#52525B] tabular-nums">
                    {formatMoney(summary.ebitda, currency, { compact: true })}
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-[#52525B] tabular-nums">
                    {summary.marginPct.toFixed(1)}%
                  </td>
                  <td className={`py-3 px-3 text-right font-mono tabular-nums ${summary.revenueGrowthPct >= 0 ? 'text-[#16A34A]' : 'text-[#DC2626]'}`}>
                    {formatPct(summary.revenueGrowthPct, true)}
                  </td>
                  <td className="py-3 pl-3 pr-5 text-right font-mono text-[#52525B] tabular-nums">
                    {summary.targetAttainmentPct.toFixed(1)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
