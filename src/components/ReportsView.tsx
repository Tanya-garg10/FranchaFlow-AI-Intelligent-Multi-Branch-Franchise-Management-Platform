import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import { Download } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  aggregateMonthlySeries,
  exportToCSV,
  formatMoney,
  formatPct,
  getAgreementStatus,
  getInventoryStatus,
  summarizeBranch,
} from '../utils/analytics';
import { PageHeader } from './shared';

type Preset = 'conservative' | 'baseline' | 'expansion';

const PRESETS: Record<Preset, { label: string; sssGrowth: number; newBranches: number; royaltyPct: number; laborShift: number; cogsShift: number }> = {
  conservative: { label: 'Conservative', sssGrowth: 2, newBranches: 1, royaltyPct: 6.0, laborShift: 1.5, cogsShift: 1.0 },
  baseline: { label: 'Baseline', sssGrowth: 8, newBranches: 3, royaltyPct: 6.5, laborShift: -0.5, cogsShift: -0.5 },
  expansion: { label: 'Expansion', sssGrowth: 15, newBranches: 7, royaltyPct: 6.5, laborShift: -1.8, cogsShift: -1.2 },
};

const NEXT_MONTHS = ["Jan '27", "Feb '27", "Mar '27", "Apr '27", "May '27", "Jun '27", "Jul '27", "Aug '27", "Sep '27", "Oct '27", "Nov '27", "Dec '27"];

export function ReportsView() {
  const { state, timeRange, pushToast } = useApp();
  const currency = state.settings.currency;

  const [preset, setPreset] = useState<Preset>('baseline');
  const [sssGrowth, setSssGrowth] = useState(8);
  const [newBranches, setNewBranches] = useState(3);
  const [royaltyPct, setRoyaltyPct] = useState(state.settings.defaultRoyaltyRate);
  const [laborShift, setLaborShift] = useState(-0.5);
  const [cogsShift, setCogsShift] = useState(-0.5);

  const applyPreset = (key: Preset) => {
    setPreset(key);
    const p = PRESETS[key];
    setSssGrowth(p.sssGrowth);
    setNewBranches(p.newBranches);
    setRoyaltyPct(p.royaltyPct);
    setLaborShift(p.laborShift);
    setCogsShift(p.cogsShift);
  };

  const historical = useMemo(() => aggregateMonthlySeries(state.branches, '12M'), [state.branches]);

  const model = useMemo(() => {
    const branchCount = Math.max(1, state.branches.length);
    const totalHistRev = historical.reduce((a, p) => a + p.revenue, 0);
    const totalHistProfit = historical.reduce((a, p) => a + p.profit, 0);
    const avgBranchMonthlyRev = totalHistRev / 12 / branchCount;
    const histMarginPct = totalHistRev > 0 ? (totalHistProfit / totalHistRev) * 100 : 18;
    const projectedMarginPct = Math.max(4, Math.min(38, histMarginPct - laborShift - cogsShift));

    const chartData: Array<{ label: string; actual?: number; projected?: number }> = historical.slice(-6).map((h) => ({
      label: `${h.month} '26`,
      actual: h.revenue,
    }));
    if (chartData.length > 0) {
      chartData[chartData.length - 1].projected = chartData[chartData.length - 1].actual;
    }

    let totalProjectedRev = 0;
    let totalProjectedProfit = 0;
    NEXT_MONTHS.forEach((label, idx) => {
      const base = historical[idx]?.revenue ?? avgBranchMonthlyRev * branchCount;
      const growthFactor = 1 + (sssGrowth / 100) * ((idx + 1) / 12);
      const addedBranches = Math.min(newBranches, Math.floor(((idx + 1) / 12) * newBranches + 0.35));
      const projected = Math.round(base * growthFactor + addedBranches * avgBranchMonthlyRev * 0.78);
      totalProjectedRev += projected;
      totalProjectedProfit += projected * (projectedMarginPct / 100);
      chartData.push({ label, projected });
    });

    return {
      chartData,
      totalProjectedRev,
      totalProjectedProfit,
      totalProjectedRoyalties: totalProjectedRev * (royaltyPct / 100),
      projectedMarginPct,
      revenueDeltaPct: totalHistRev > 0 ? ((totalProjectedRev - totalHistRev) / totalHistRev) * 100 : 0,
    };
  }, [state.branches, historical, sssGrowth, newBranches, royaltyPct, laborShift, cogsShift]);

  const exports = [
    {
      title: 'Branch Performance',
      desc: `${state.branches.length} branches · Revenue, EBITDA, margin, attainment`,
      run: () => {
        exportToCSV(
          'franchaflow-branches.csv',
          ['Code', 'Name', 'Region', 'Revenue', 'EBITDA', 'Margin %', 'Status'],
          state.branches.map((b) => {
            const s = summarizeBranch(b, timeRange);
            return [b.code, b.name, b.region, Math.round(s.revenue), Math.round(s.ebitda), s.marginPct.toFixed(1), b.status];
          })
        );
        pushToast('Branch report exported', 'CSV saved locally.', 'success');
      },
    },
    {
      title: 'Sales & Ledger',
      desc: `${state.transactions.length} transactions · All inflows and outflows`,
      run: () => {
        exportToCSV(
          'franchaflow-sales.csv',
          ['Date', 'Ref', 'Branch', 'Type', 'Counterparty', 'Status', 'Amount USD'],
          state.transactions.map((t) => [t.date, t.reference, t.branchName, t.type, t.counterparty, t.status, t.amount])
        );
        pushToast('Sales report exported', 'CSV saved locally.', 'success');
      },
    },
    {
      title: 'Royalty Schedule',
      desc: `${state.invoices.length} invoices · Paid, pending, and overdue balances`,
      run: () => {
        exportToCSV(
          'franchaflow-royalties.csv',
          ['Invoice', 'Branch', 'Gross Sales', 'Rate %', 'Amount Due', 'Due Date', 'Status'],
          state.invoices.map((i) => [i.invoiceNumber, i.branchName, i.grossSales, (i.royaltyRate * 100).toFixed(1), i.amountDue, i.dueDate, i.status])
        );
        pushToast('Royalty report exported', 'CSV saved locally.', 'success');
      },
    },
    {
      title: 'Inventory Health',
      desc: `${state.inventory.length} SKUs · Stock on hand and reorder flags`,
      run: () => {
        exportToCSV(
          'franchaflow-inventory.csv',
          ['SKU', 'Name', 'Branch', 'On Hand', 'Reorder Point', 'Status'],
          state.inventory.map((i) => [i.sku, i.name, i.branchName, i.onHand, i.reorderPoint, getInventoryStatus(i)])
        );
        pushToast('Inventory report exported', 'CSV saved locally.', 'success');
      },
    },
    {
      title: 'Employee Roster',
      desc: `${state.employees.length} team members · Roles, shifts, and status`,
      run: () => {
        exportToCSV(
          'franchaflow-employees.csv',
          ['Name', 'Email', 'Role', 'Branch', 'Shift', 'Status', 'Annual Comp USD'],
          state.employees.map((e) => [e.name, e.email, e.role, e.branchName, e.shift, e.status, e.annualComp])
        );
        pushToast('Employee report exported', 'CSV saved locally.', 'success');
      },
    },
    {
      title: 'Franchise Agreements',
      desc: `${state.agreements.length} contracts · Expiration and renewal fees`,
      run: () => {
        exportToCSV(
          'franchaflow-agreements.csv',
          ['Agreement', 'Branch', 'Entity', 'End Date', 'Renewal Fee USD', 'Status'],
          state.agreements.map((a) => [a.agreementNumber, a.branchName, a.franchiseeEntity, a.endDate, a.renewalFee, getAgreementStatus(a)])
        );
        pushToast('Agreements report exported', 'CSV saved locally.', 'success');
      },
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Forecasting"
        description="Download operational CSV exports and model next-year revenue scenarios"
      />

      {/* Export Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {exports.map((ex) => (
          <div key={ex.title} className="flex flex-col justify-between rounded-lg border border-[#E4E4E7] bg-white p-4">
            <div>
              <h3 className="text-sm font-semibold text-[#18181B]">{ex.title}</h3>
              <p className="mt-1 text-xs text-[#71717A]">{ex.desc}</p>
            </div>
            <button
              onClick={ex.run}
              className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-md border border-[#E4E4E7] bg-[#FAFAF9] px-3 py-1.5 text-xs font-medium text-[#18181B] hover:bg-[#F4F4F5]"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
          </div>
        ))}
      </section>

      {/* Scenario Forecast Planner */}
      <section className="rounded-lg border border-[#E4E4E7] bg-white p-5 sm:p-6 space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-sm font-semibold text-[#18181B]">12-Month Scenario Forecast</h3>
            <p className="mt-0.5 text-xs text-[#71717A]">Deterministic FY27 projection built from trailing actuals</p>
          </div>
          <div className="flex items-center rounded-md border border-[#E4E4E7] bg-[#FAFAF9] p-0.5 self-start">
            {(Object.keys(PRESETS) as Preset[]).map((key) => (
              <button
                key={key}
                onClick={() => applyPreset(key)}
                className={`rounded px-3 py-1 text-xs font-medium transition-colors ${
                  preset === key ? 'bg-white text-[#18181B] shadow-sm' : 'text-[#71717A] hover:text-[#18181B]'
                }`}
              >
                {PRESETS[key].label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 border-y border-[#E4E4E7] py-4">
          <div>
            <p className="text-[11px] text-[#71717A]">Projected FY27 Revenue</p>
            <p className="mt-1 font-mono text-lg font-semibold text-[#18181B] tabular-nums">{formatMoney(model.totalProjectedRev, currency, { compact: true })}</p>
            <p className={`text-[11px] font-mono tabular-nums ${model.revenueDeltaPct >= 0 ? 'text-[#16A34A]' : 'text-[#DC2626]'}`}>{formatPct(model.revenueDeltaPct, true)} vs FY26</p>
          </div>
          <div>
            <p className="text-[11px] text-[#71717A]">Projected Royalties</p>
            <p className="mt-1 font-mono text-lg font-semibold text-[#7655D9] tabular-nums">{formatMoney(model.totalProjectedRoyalties, currency, { compact: true })}</p>
          </div>
          <div>
            <p className="text-[11px] text-[#71717A]">Projected EBITDA</p>
            <p className="mt-1 font-mono text-lg font-semibold text-[#18181B] tabular-nums">{formatMoney(model.totalProjectedProfit, currency, { compact: true })}</p>
          </div>
          <div>
            <p className="text-[11px] text-[#71717A]">Projected Margin</p>
            <p className="mt-1 font-mono text-lg font-semibold text-[#18181B] tabular-nums">{formatPct(model.projectedMarginPct)}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-center">
          <div className="xl:col-span-4 space-y-4">
            {[
              { label: 'Same-Store Growth', display: `${sssGrowth > 0 ? '+' : ''}${sssGrowth}%`, value: sssGrowth, min: -10, max: 25, step: 1, set: setSssGrowth },
              { label: 'New Branch Openings', display: `${newBranches} units`, value: newBranches, min: 0, max: 12, step: 1, set: setNewBranches },
              { label: 'Blended Royalty Rate', display: `${royaltyPct.toFixed(1)}%`, value: royaltyPct, min: 4, max: 10, step: 0.5, set: setRoyaltyPct },
              { label: 'Labor Variance', display: `${laborShift > 0 ? '+' : ''}${laborShift.toFixed(1)} pts`, value: laborShift, min: -5, max: 6, step: 0.5, set: setLaborShift },
              { label: 'COGS Variance', display: `${cogsShift > 0 ? '+' : ''}${cogsShift.toFixed(1)} pts`, value: cogsShift, min: -5, max: 5, step: 0.5, set: setCogsShift },
            ].map((s) => (
              <div key={s.label}>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-[#52525B]">{s.label}</span>
                  <span className="font-mono font-medium text-[#7655D9] tabular-nums">{s.display}</span>
                </div>
                <input type="range" min={s.min} max={s.max} step={s.step} value={s.value} onChange={(e) => s.set(Number(e.target.value))} className="ff-slider w-full" />
              </div>
            ))}
          </div>

          <div className="xl:col-span-8 h-[270px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={model.chartData} margin={{ top: 6, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="repProjGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#7655D9" stopOpacity={0.18} />
                    <stop offset="100%" stopColor="#7655D9" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#F4F4F5" vertical={false} />
                <XAxis dataKey="label" axisLine={false} tickLine={false} interval={2} tick={{ fill: '#71717A', fontSize: 10, fontFamily: 'IBM Plex Mono' }} />
                <YAxis axisLine={false} tickLine={false} width={60} tickFormatter={(v) => formatMoney(v, currency, { compact: true })} tick={{ fill: '#71717A', fontSize: 11, fontFamily: 'IBM Plex Mono' }} />
                <ReferenceLine x="Dec '26" stroke="#D4D4D8" strokeDasharray="3 3" />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (!active || !payload?.length) return null;
                    const d = payload[0].payload;
                    return (
                      <div className="rounded-md border border-[#E4E4E7] bg-white p-2.5 text-xs shadow-md font-mono tabular-nums">
                        <p className="font-sans font-semibold text-[#18181B]">{label}</p>
                        {d.actual !== undefined && <p className="text-[#52525B]">Actual: {formatMoney(d.actual, currency, { compact: true })}</p>}
                        {d.projected !== undefined && <p className="text-[#7655D9]">Forecast: {formatMoney(d.projected, currency, { compact: true })}</p>}
                      </div>
                    );
                  }}
                />
                <Area type="monotone" dataKey="actual" stroke="#18181B" strokeWidth={1.8} fill="transparent" />
                <Area type="monotone" dataKey="projected" stroke="#7655D9" strokeWidth={2} strokeDasharray="5 4" fill="url(#repProjGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>
    </div>
  );
}
