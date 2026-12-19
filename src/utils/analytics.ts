import {
  AgreementStatus,
  AppState,
  Branch,
  CurrencyCode,
  FranchiseAgreement,
  InventoryItem,
  Region,
  TimeRange,
  WorkspaceSettings,
} from '../types';

const CURRENCY_RATES: Record<CurrencyCode, number> = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
};

const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
  USD: '$',
  EUR: '€',
  GBP: '£',
};

export function formatMoney(
  amountUSD: number,
  currency: CurrencyCode = 'USD',
  opts?: { compact?: boolean; signed?: boolean }
): string {
  const rate = CURRENCY_RATES[currency];
  const converted = amountUSD * rate;
  const symbol = CURRENCY_SYMBOLS[currency];
  const abs = Math.abs(converted);
  const sign = converted < 0 ? '-' : opts?.signed && converted > 0 ? '+' : '';

  if (opts?.compact) {
    if (abs >= 1_000_000) {
      return `${sign}${symbol}${(abs / 1_000_000).toFixed(2)}M`;
    }
    if (abs >= 1_000) {
      return `${sign}${symbol}${(abs / 1_000).toFixed(1)}k`;
    }
  }

  return `${sign}${symbol}${Math.round(abs).toLocaleString('en-US')}`;
}

export function formatNumber(n: number): string {
  return Math.round(n).toLocaleString('en-US');
}

export function formatPct(n: number, signed = false): string {
  const s = signed && n > 0 ? '+' : '';
  return `${s}${n.toFixed(1)}%`;
}

export function getMonthCount(range: TimeRange): number {
  if (range === '30D') return 1;
  if (range === '90D') return 3;
  return 12;
}

export function filterBranchesByRegion(branches: Branch[], region: Region): Branch[] {
  if (region === 'All Regions') return branches;
  return branches.filter((b) => b.region === region);
}

export interface BranchRangeSummary {
  revenue: number;
  prevRevenue: number;
  revenueGrowthPct: number;
  cogs: number;
  labor: number;
  rent: number;
  otherOpex: number;
  totalExpenses: number;
  ebitda: number;
  marginPct: number;
  target: number;
  targetAttainmentPct: number;
  orders: number;
  avgTicket: number;
  royalty: number;
}

export function summarizeBranch(branch: Branch, range: TimeRange): BranchRangeSummary {
  const count = getMonthCount(range);
  const totalMonths = branch.monthly.length;
  const currentSlice = branch.monthly.slice(Math.max(0, totalMonths - count));
  const prevSlice =
    count === 12
      ? currentSlice.slice(0, 6)
      : branch.monthly.slice(Math.max(0, totalMonths - count * 2), Math.max(0, totalMonths - count));

  const sum = <K extends keyof (typeof currentSlice)[number]>(
    arr: typeof currentSlice,
    key: K
  ) => arr.reduce((acc, m) => acc + Number(m[key]), 0);

  const revenue = sum(currentSlice, 'revenue');
  const prevRevenueRaw = prevSlice.length ? sum(prevSlice, 'revenue') : revenue * 0.94;
  const prevRevenue = count === 12 ? prevRevenueRaw * 1.92 : prevRevenueRaw;
  const cogs = sum(currentSlice, 'cogs');
  const labor = sum(currentSlice, 'labor');
  const rent = sum(currentSlice, 'rent');
  const otherOpex = sum(currentSlice, 'otherOpex');
  const totalExpenses = cogs + labor + rent + otherOpex;
  const ebitda = revenue - totalExpenses;
  const marginPct = revenue > 0 ? (ebitda / revenue) * 100 : 0;
  const target = sum(currentSlice, 'target');
  const targetAttainmentPct = target > 0 ? (revenue / target) * 100 : 0;
  const orders = sum(currentSlice, 'orders');
  const avgTicket = orders > 0 ? revenue / orders : 0;
  const royalty = revenue * branch.royaltyRate;
  const revenueGrowthPct =
    prevRevenue > 0 ? ((revenue - prevRevenue) / prevRevenue) * 100 : 0;

  return {
    revenue,
    prevRevenue,
    revenueGrowthPct,
    cogs,
    labor,
    rent,
    otherOpex,
    totalExpenses,
    ebitda,
    marginPct,
    target,
    targetAttainmentPct,
    orders,
    avgTicket,
    royalty,
  };
}

export interface AggregateMonthlyPoint {
  month: string;
  fullDate: string;
  revenue: number;
  profit: number;
  target: number;
  cogs: number;
  labor: number;
  rent: number;
  otherOpex: number;
  orders: number;
  marginPct: number;
  royalties: number;
}

export function aggregateMonthlySeries(
  branches: Branch[],
  range: TimeRange
): AggregateMonthlyPoint[] {
  if (!branches.length) return [];
  const monthCount = branches[0].monthly.length;
  const series: AggregateMonthlyPoint[] = [];

  for (let i = 0; i < monthCount; i++) {
    const ref = branches[0].monthly[i];
    let revenue = 0;
    let target = 0;
    let cogs = 0;
    let labor = 0;
    let rent = 0;
    let otherOpex = 0;
    let orders = 0;
    let royalties = 0;

    for (const b of branches) {
      const m = b.monthly[i];
      if (!m) continue;
      revenue += m.revenue;
      target += m.target;
      cogs += m.cogs;
      labor += m.labor;
      rent += m.rent;
      otherOpex += m.otherOpex;
      orders += m.orders;
      royalties += m.revenue * b.royaltyRate;
    }

    const profit = revenue - (cogs + labor + rent + otherOpex);
    series.push({
      month: ref.month,
      fullDate: ref.fullDate,
      revenue,
      profit,
      target,
      cogs,
      labor,
      rent,
      otherOpex,
      orders,
      marginPct: revenue > 0 ? (profit / revenue) * 100 : 0,
      royalties: Math.round(royalties),
    });
  }

  if (range === '90D') return series.slice(-6);
  if (range === '30D') return series.slice(-4);
  return series;
}

export function deriveBranchStatus(
  branch: Branch,
  settings: WorkspaceSettings
): Branch['status'] {
  const summary = summarizeBranch(branch, '90D');
  if (summary.marginPct < settings.watchlistMarginPct) return 'review';
  if (summary.marginPct < settings.targetMarginPct) return 'watchlist';
  return 'optimal';
}

export function getInventoryStatus(item: InventoryItem): 'Critical' | 'Low' | 'Healthy' {
  if (item.onHand <= Math.floor(item.reorderPoint * 0.45)) return 'Critical';
  if (item.onHand < item.reorderPoint) return 'Low';
  return 'Healthy';
}

const REFERENCE_DATE = new Date('2026-12-19T00:00:00Z');

export function daysUntil(dateStr: string): number {
  const target = new Date(`${dateStr}T00:00:00Z`);
  return Math.round((target.getTime() - REFERENCE_DATE.getTime()) / (1000 * 60 * 60 * 24));
}

export function getAgreementStatus(agreement: FranchiseAgreement): AgreementStatus {
  const days = daysUntil(agreement.endDate);
  if (days < 0) return 'Expired';
  if (days <= 120) return 'Renewal Due';
  return 'Active';
}

export function buildAnalystSnapshot(state: AppState, region: Region, range: TimeRange) {
  const branches = filterBranchesByRegion(state.branches, region).map((b) => {
    const s = summarizeBranch(b, range);
    return {
      code: b.code,
      name: b.name,
      city: b.city,
      region: b.region,
      status: b.status,
      revenue: Math.round(s.revenue),
      ebitda: Math.round(s.ebitda),
      marginPct: Number(s.marginPct.toFixed(1)),
      growthPct: Number(s.revenueGrowthPct.toFixed(1)),
      planAttainmentPct: Number(s.targetAttainmentPct.toFixed(1)),
      orders: Math.round(s.orders),
      royaltyRatePct: Number((b.royaltyRate * 100).toFixed(1)),
    };
  });

  const lowStock = state.inventory
    .filter((i) => getInventoryStatus(i) !== 'Healthy')
    .map((i) => ({
      sku: i.sku,
      name: i.name,
      branch: i.branchName,
      onHand: i.onHand,
      reorderPoint: i.reorderPoint,
      unit: i.unit,
      status: getInventoryStatus(i),
    }));

  const renewals = state.agreements
    .filter((a) => getAgreementStatus(a) !== 'Active')
    .map((a) => ({
      agreementNumber: a.agreementNumber,
      branch: a.branchName,
      entity: a.franchiseeEntity,
      endDate: a.endDate,
      daysRemaining: daysUntil(a.endDate),
      renewalFee: a.renewalFee,
      autoRenew: a.autoRenew,
    }));

  const pendingInvoices = state.invoices
    .filter((i) => i.status !== 'Settled')
    .map((i) => ({
      invoice: i.invoiceNumber,
      branch: i.branchName,
      amountDue: i.amountDue,
      dueDate: i.dueDate,
      status: i.status,
    }));

  return {
    asOf: '2026-12-19',
    currency: state.settings.currency,
    regionScope: region,
    timeRange: range,
    totals: {
      activeBranches: branches.length,
      totalRevenue: branches.reduce((a, b) => a + b.revenue, 0),
      totalEbitda: branches.reduce((a, b) => a + b.ebitda, 0),
      totalOrders: branches.reduce((a, b) => a + b.orders, 0),
      pendingRoyalties: pendingInvoices.reduce((a, i) => a + i.amountDue, 0),
      activeEmployees: state.employees.filter((e) => e.status === 'Active').length,
      lowStockItems: lowStock.length,
      renewalsDue: renewals.length,
    },
    branches,
    pendingInvoices,
    lowStockItems: lowStock,
    agreementsRenewalDue: renewals,
  };
}

export function exportToCSV(filename: string, headers: string[], rows: (string | number)[][]) {
  const escape = (val: string | number) => {
    const s = String(val);
    if (s.includes(',') || s.includes('"') || s.includes('\n')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };
  const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
