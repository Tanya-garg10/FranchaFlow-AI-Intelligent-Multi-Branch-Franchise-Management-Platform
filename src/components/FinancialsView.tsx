import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { Check, Send, Download } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Region, TimeRange, TransactionStatus } from '../types';
import {
  aggregateMonthlySeries,
  exportToCSV,
  filterBranchesByRegion,
  formatMoney,
  formatPct,
  summarizeBranch,
} from '../utils/analytics';
import { PageHeader, TxStatusLabel } from './shared';

const EXPENSE_COLORS = ['#7655D9', '#18181B', '#A1A1AA', '#D4D4D8'];

export function FinancialsView() {
  const {
    state,
    timeRange,
    setTimeRange,
    region,
    setRegion,
    markInvoicePaid,
    sendInvoiceReminder,
    setSelectedBranchId,
    pushToast,
  } = useApp();

  const [invoiceFilter, setInvoiceFilter] = useState<'all' | TransactionStatus>('all');
  const currency = state.settings.currency;

  const filteredBranches = useMemo(
    () => filterBranchesByRegion(state.branches, region),
    [state.branches, region]
  );

  const monthlySeries = useMemo(
    () => aggregateMonthlySeries(filteredBranches, timeRange),
    [filteredBranches, timeRange]
  );

  const totals = useMemo(() => {
    let revenue = 0, cogs = 0, labor = 0, rent = 0, otherOpex = 0, ebitda = 0, royalty = 0;
    for (const b of filteredBranches) {
      const s = summarizeBranch(b, timeRange);
      revenue += s.revenue; cogs += s.cogs; labor += s.labor; rent += s.rent;
      otherOpex += s.otherOpex; ebitda += s.ebitda; royalty += s.royalty;
    }
    const totalCost = cogs + labor + rent + otherOpex;
    return {
      revenue, cogs, labor, rent, otherOpex, totalCost, ebitda, royalty,
      grossMarginPct: revenue > 0 ? ((revenue - cogs) / revenue) * 100 : 0,
      laborPct: revenue > 0 ? (labor / revenue) * 100 : 0,
      cogsPct: revenue > 0 ? (cogs / revenue) * 100 : 0,
      ebitdaMarginPct: revenue > 0 ? (ebitda / revenue) * 100 : 0,
      effectiveRoyaltyPct: revenue > 0 ? (royalty / revenue) * 100 : 0,
    };
  }, [filteredBranches, timeRange]);

  const expenseBreakdown = useMemo(
    () => [
      { name: 'COGS & Supply', value: totals.cogs, pct: totals.totalCost ? (totals.cogs / totals.totalCost) * 100 : 0 },
      { name: 'Store Payroll', value: totals.labor, pct: totals.totalCost ? (totals.labor / totals.totalCost) * 100 : 0 },
      { name: 'Lease & CAM', value: totals.rent, pct: totals.totalCost ? (totals.rent / totals.totalCost) * 100 : 0 },
      { name: 'Other OpEx', value: totals.otherOpex, pct: totals.totalCost ? (totals.otherOpex / totals.totalCost) * 100 : 0 },
    ],
    [totals]
  );

  const scopedInvoices = useMemo(
    () =>
      state.invoices
        .filter((i) => (region === 'All Regions' ? true : i.region === region))
        .filter((i) => (invoiceFilter === 'all' ? true : i.status === invoiceFilter))
        .sort((a, b) => ({ Overdue: 0, Pending: 1, Settled: 2 })[a.status] - ({ Overdue: 0, Pending: 1, Settled: 2 })[b.status]),
    [state.invoices, region, invoiceFilter]
  );

  const invoiceTotals = useMemo(() => {
    const scoped = state.invoices.filter((i) => region === 'All Regions' || i.region === region);
    return {
      settled: scoped.filter((i) => i.status === 'Settled').reduce((a, b) => a + b.amountDue, 0),
      pending: scoped.filter((i) => i.status === 'Pending').reduce((a, b) => a + b.amountDue, 0),
      overdue: scoped.filter((i) => i.status === 'Overdue').reduce((a, b) => a + b.amountDue, 0),
    };
  }, [state.invoices, region]);

  const handleExport = () => {
    const headers = ['Invoice', 'Branch', 'Region', 'Period', 'Gross Sales', 'Rate %', 'Amount Due', 'Due Date', 'Status'];
    const rows = scopedInvoices.map((i) => [
      i.invoiceNumber, i.branchName, i.region, i.period, i.grossSales, (i.royaltyRate * 100).toFixed(1), i.amountDue, i.dueDate, i.status,
    ]);
    exportToCSV('franchaflow-royalties.csv', headers, rows);
    pushToast('Royalty schedule exported', `${rows.length} invoices saved to CSV.`, 'success');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Royalties & Financials"
        description="Unit economics, cash flow summary, and branch royalty billing schedule"
        actions={
          <>
            <select
              aria-label="Filter region"
              value={region}
              onChange={(e) => setRegion(e.target.value as Region)}
              className="rounded-md border border-[#E4E4E7] bg-white px-2.5 py-2 text-xs text-[#18181B]"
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
              className="rounded-md border border-[#E4E4E7] bg-white px-2.5 py-2 font-mono text-xs text-[#18181B]"
            >
              <option value="30D">30D</option>
              <option value="90D">90D</option>
              <option value="12M">12M</option>
            </select>
            <button
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-white px-3 py-2 text-xs font-medium text-[#18181B] hover:bg-[#F4F4F5]"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
          </>
        }
      />

      {/* Unit Economics */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: 'Gross Margin', value: formatPct(totals.grossMarginPct), sub: 'Rev less COGS' },
          { label: 'COGS Ratio', value: formatPct(totals.cogsPct), sub: formatMoney(totals.cogs, currency, { compact: true }) },
          { label: 'Labor Ratio', value: formatPct(totals.laborPct), sub: formatMoney(totals.labor, currency, { compact: true }) },
          { label: 'EBITDA Margin', value: formatPct(totals.ebitdaMarginPct), sub: formatMoney(totals.ebitda, currency, { compact: true }), accent: true },
          { label: 'Effective Royalty', value: formatPct(totals.effectiveRoyaltyPct), sub: formatMoney(totals.royalty, currency, { compact: true }) },
        ].map((item) => (
          <div key={item.label} className="rounded-lg border border-[#E4E4E7] bg-white p-4">
            <p className="text-[11px] font-medium text-[#71717A]">{item.label}</p>
            <p className={`mt-1 font-mono text-lg font-semibold tabular-nums ${item.accent ? 'text-[#7655D9]' : 'text-[#18181B]'}`}>
              {item.value}
            </p>
            <p className="mt-0.5 font-mono text-[11px] text-[#71717A] tabular-nums">{item.sub}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        <section className="xl:col-span-7 rounded-lg border border-[#E4E4E7] bg-white p-5 flex flex-col">
          <div className="pb-4">
            <h3 className="text-sm font-semibold text-[#18181B]">Monthly revenue &amp; operating profit</h3>
            <p className="mt-0.5 text-xs text-[#71717A]">Gross sales compared against EBITDA</p>
          </div>
          <div className="h-[245px] w-full flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlySeries} margin={{ top: 4, right: 8, left: 0, bottom: 0 }} barGap={4}>
                <CartesianGrid stroke="#F4F4F5" vertical={false} />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#71717A', fontSize: 11 }} />
                <YAxis axisLine={false} tickLine={false} width={58} tickFormatter={(v) => formatMoney(v, currency, { compact: true })} tick={{ fill: '#71717A', fontSize: 11, fontFamily: 'IBM Plex Mono' }} />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (!active || !payload?.length) return null;
                    const d = payload[0].payload;
                    return (
                      <div className="rounded-md border border-[#E4E4E7] bg-white p-2.5 text-xs shadow-md font-mono tabular-nums">
                        <p className="font-sans font-semibold text-[#18181B] mb-1">{label} 2026</p>
                        <p className="text-[#18181B]">Revenue: {formatMoney(d.revenue, currency, { compact: true })}</p>
                        <p className="text-[#7655D9]">Profit: {formatMoney(d.profit, currency, { compact: true })}</p>
                      </div>
                    );
                  }}
                />
                <Bar dataKey="revenue" fill="#E4E4E7" radius={[3, 3, 0, 0]} maxBarSize={22} />
                <Bar dataKey="profit" fill="#7655D9" radius={[3, 3, 0, 0]} maxBarSize={22} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="xl:col-span-5 rounded-lg border border-[#E4E4E7] bg-white p-5 flex flex-col">
          <div className="pb-3">
            <h3 className="text-sm font-semibold text-[#18181B]">Expense allocation</h3>
            <p className="mt-0.5 text-xs text-[#71717A]">
              Total costs: <span className="font-mono text-[#18181B] tabular-nums">{formatMoney(totals.totalCost, currency, { compact: true })}</span>
            </p>
          </div>
          <div className="relative h-[165px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={expenseBreakdown} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={52} outerRadius={72} paddingAngle={2} stroke="none">
                  {expenseBreakdown.map((e, idx) => (
                    <Cell key={e.name} fill={EXPENSE_COLORS[idx % EXPENSE_COLORS.length]} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-mono text-base font-semibold text-[#18181B] tabular-nums">{formatPct(totals.ebitdaMarginPct)}</span>
              <span className="text-[10px] text-[#71717A]">EBITDA</span>
            </div>
          </div>
          <div className="mt-auto divide-y divide-[#F4F4F5] border-t border-[#E4E4E7] pt-2">
            {expenseBreakdown.map((item, idx) => (
              <div key={item.name} className="flex items-center justify-between py-2 text-xs">
                <span className="flex items-center gap-2 text-[#52525B]">
                  <span className="h-2 w-2 rounded-sm" style={{ backgroundColor: EXPENSE_COLORS[idx % EXPENSE_COLORS.length] }} />
                  {item.name}
                </span>
                <span className="font-mono text-[#18181B] tabular-nums">
                  {formatMoney(item.value, currency, { compact: true })} <span className="text-[#71717A]">({item.pct.toFixed(1)}%)</span>
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Royalty Billing Schedule */}
      <section className="overflow-hidden rounded-lg border border-[#E4E4E7] bg-white">
        <div className="flex flex-col gap-3 border-b border-[#E4E4E7] px-5 py-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="text-sm font-semibold text-[#18181B]">Royalty billing schedule</h3>
            <p className="mt-0.5 text-xs text-[#71717A]">
              Settled <span className="font-mono text-[#16A34A] tabular-nums">{formatMoney(invoiceTotals.settled, currency)}</span>
              {' · '}Pending <span className="font-mono text-[#D97706] tabular-nums">{formatMoney(invoiceTotals.pending, currency)}</span>
              {' · '}Overdue <span className="font-mono text-[#DC2626] tabular-nums">{formatMoney(invoiceTotals.overdue, currency)}</span>
            </p>
          </div>
          <div className="flex items-center rounded-md border border-[#E4E4E7] bg-[#FAFAF9] p-0.5">
            {(['all', 'Overdue', 'Pending', 'Settled'] as ('all' | TransactionStatus)[]).map((st) => (
              <button
                key={st}
                onClick={() => setInvoiceFilter(st)}
                className={`rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  invoiceFilter === st ? 'bg-white text-[#18181B] shadow-sm' : 'text-[#71717A] hover:text-[#18181B]'
                }`}
              >
                {st === 'all' ? 'All' : st}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left">
            <thead>
              <tr className="border-b border-[#E4E4E7] bg-[#FAFAF9] text-[11px] font-medium text-[#71717A]">
                <th className="py-2.5 pl-5 pr-3">Invoice</th>
                <th className="py-2.5 px-3">Branch</th>
                <th className="py-2.5 px-3 text-right">Gross Sales</th>
                <th className="py-2.5 px-3 text-right">Rate</th>
                <th className="py-2.5 px-3 text-right">Amount Due</th>
                <th className="py-2.5 px-3">Due Date</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 pl-3 pr-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4F4F5] text-[13px]">
              {scopedInvoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-[#FAFAF9]">
                  <td className="py-3 pl-5 pr-3 font-mono text-xs text-[#52525B] tabular-nums">{inv.invoiceNumber}</td>
                  <td className="py-3 px-3">
                    <button onClick={() => setSelectedBranchId(inv.branchId)} className="text-left font-medium text-[#18181B] hover:text-[#7655D9]">
                      {inv.branchName}
                    </button>
                    <p className="text-[11px] text-[#71717A]">{inv.region}</p>
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-[#52525B] tabular-nums">{formatMoney(inv.grossSales, currency)}</td>
                  <td className="py-3 px-3 text-right font-mono text-[#71717A] tabular-nums">{(inv.royaltyRate * 100).toFixed(1)}%</td>
                  <td className="py-3 px-3 text-right font-mono font-medium text-[#18181B] tabular-nums">{formatMoney(inv.amountDue, currency)}</td>
                  <td className="py-3 px-3 font-mono text-xs text-[#52525B] tabular-nums">
                    {inv.dueDate}
                    {inv.lastReminder && <p className="text-[10px] text-[#71717A]">Reminded {inv.lastReminder}</p>}
                  </td>
                  <td className="py-3 px-3"><TxStatusLabel status={inv.status} /></td>
                  <td className="py-3 pl-3 pr-5 text-right">
                    {inv.status === 'Settled' ? (
                      <span className="text-xs text-[#A1A1AA]">Completed</span>
                    ) : (
                      <div className="inline-flex items-center gap-1.5">
                        <button onClick={() => sendInvoiceReminder(inv.id)} className="inline-flex items-center gap-1 rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1 text-[11px] font-medium text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#18181B]">
                          <Send className="w-3 h-3" /> Remind
                        </button>
                        <button onClick={() => markInvoicePaid(inv.id)} className="inline-flex items-center gap-1 rounded-md bg-[#7655D9] px-2.5 py-1 text-[11px] font-medium text-white hover:bg-[#6445C4]">
                          <Check className="w-3 h-3" /> Mark Paid
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
