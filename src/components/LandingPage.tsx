import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Building2,
  Landmark,
  BarChart3,
  Boxes,
  FileText,
  Sparkles,
  Check,
  Menu,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { aggregateMonthlySeries, formatMoney, formatNumber, summarizeBranch } from '../utils/analytics';
import { BrandMark, BranchStatusLabel } from './shared';

export function LandingPage() {
  const { state, user } = useApp();
  const navigate = useNavigate();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const previewSeries = useMemo(
    () => aggregateMonthlySeries(state.branches, '12M'),
    [state.branches]
  );

  const previewTotals = useMemo(() => {
    const rev = state.branches.reduce((a, b) => a + summarizeBranch(b, '12M').revenue, 0);
    const sales = state.branches.reduce((a, b) => a + summarizeBranch(b, '12M').orders, 0);
    const pending = state.invoices
      .filter((i) => i.status !== 'Settled')
      .reduce((a, i) => a + i.amountDue, 0);
    return {
      revenue: rev,
      branches: state.branches.length,
      sales,
      pending,
    };
  }, [state.branches, state.invoices]);

  const previewBranches = useMemo(
    () =>
      [...state.branches]
        .map((branch) => ({ branch, summary: summarizeBranch(branch, '12M') }))
        .sort((a, b) => b.summary.revenue - a.summary.revenue)
        .slice(0, 4),
    [state.branches]
  );

  const scrollToSection = (id: string) => {
    setMobileNavOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#FAFAF9] text-[#18181B]">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-[#E4E4E7]/80 bg-[#FAFAF9]/90 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-5 sm:px-8">
          <Link
            to="/"
            className="flex items-center gap-2.5 text-[15px] font-semibold tracking-tight text-[#18181B] whitespace-nowrap shrink-0"
          >
            <BrandMark className="w-6 h-6 shrink-0" />
            <span>FranchaFlow AI</span>
          </Link>

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7 text-[13px] font-medium text-[#52525B]">
            <button onClick={() => scrollToSection('product')} className="hover:text-[#18181B] transition-colors whitespace-nowrap shrink-0">
              Product
            </button>
            <button onClick={() => scrollToSection('features')} className="hover:text-[#18181B] transition-colors whitespace-nowrap shrink-0">
              Features
            </button>
            <button onClick={() => scrollToSection('solutions')} className="hover:text-[#18181B] transition-colors whitespace-nowrap shrink-0">
              Solutions
            </button>
            <button onClick={() => scrollToSection('about')} className="hover:text-[#18181B] transition-colors whitespace-nowrap shrink-0">
              About
            </button>
          </nav>

          <div className="hidden md:flex items-center gap-3 shrink-0">
            {user ? (
              <button
                onClick={() => navigate('/app/dashboard')}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#18181B] px-3.5 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[#27272A] whitespace-nowrap"
              >
                Open Dashboard
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-3 py-2 text-[13px] font-medium text-[#52525B] transition-colors hover:text-[#18181B] whitespace-nowrap"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="rounded-md bg-[#7655D9] px-3.5 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[#6445C4] whitespace-nowrap"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>

          <button
            onClick={() => setMobileNavOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="md:hidden rounded-md border border-[#E4E4E7] bg-white p-2 text-[#18181B]"
          >
            {mobileNavOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>

        {/* Mobile Nav */}
        {mobileNavOpen && (
          <div className="md:hidden border-t border-[#E4E4E7] bg-white px-5 py-4 space-y-3">
            <div className="flex flex-col space-y-2 text-sm font-medium text-[#52525B]">
              <button onClick={() => scrollToSection('product')} className="py-1.5 text-left hover:text-[#18181B]">Product</button>
              <button onClick={() => scrollToSection('features')} className="py-1.5 text-left hover:text-[#18181B]">Features</button>
              <button onClick={() => scrollToSection('solutions')} className="py-1.5 text-left hover:text-[#18181B]">Solutions</button>
              <button onClick={() => scrollToSection('about')} className="py-1.5 text-left hover:text-[#18181B]">About</button>
            </div>
            <div className="flex flex-col gap-2 pt-3 border-t border-[#E4E4E7]">
              {user ? (
                <Link to="/app/dashboard" className="rounded-md bg-[#18181B] px-4 py-2.5 text-center text-sm font-medium text-white">
                  Open Dashboard
                </Link>
              ) : (
                <>
                  <Link to="/login" className="rounded-md border border-[#E4E4E7] px-4 py-2 text-center text-sm font-medium text-[#18181B]">
                    Sign In
                  </Link>
                  <Link to="/register" className="rounded-md bg-[#7655D9] px-4 py-2 text-center text-sm font-medium text-white">
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main>
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-5 sm:px-8 pt-20 pb-16 sm:pt-24 sm:pb-24">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto max-w-3xl text-center"
          >
            <h1 className="text-[clamp(2.25rem,5vw,3.75rem)] font-semibold leading-[1.08] tracking-[-0.035em] text-[#18181B]">
              Every Branch. One Clear Vision.
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-[16px] sm:text-[17px] leading-relaxed text-[#71717A]">
              Manage your franchise network, understand business performance, and make smarter decisions — all from one connected platform.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                to={user ? '/app/dashboard' : '/register'}
                className="inline-flex items-center gap-2 rounded-md bg-[#7655D9] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#6445C4]"
              >
                Get Started
                <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                onClick={() => scrollToSection('product')}
                className="rounded-md border border-[#E4E4E7] bg-white px-5 py-2.5 text-sm font-medium text-[#18181B] transition-colors hover:bg-[#F4F4F5]"
              >
                Explore Platform
              </button>
            </div>
          </motion.div>

          {/* Real Live Product Dashboard Preview */}
          <motion.div
            id="product"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="mt-14 scroll-mt-24 overflow-hidden rounded-xl border border-[#E4E4E7] bg-white shadow-[0_20px_50px_-24px_rgba(24,24,27,0.12)]"
          >
            {/* Preview Top Bar */}
            <div className="flex items-center justify-between border-b border-[#E4E4E7] bg-[#FAFAF9] px-5 py-3">
              <div className="flex items-center gap-2 text-xs text-[#71717A]">
                <BrandMark className="w-4 h-4" />
                <span className="font-medium text-[#18181B]">FranchaFlow AI</span>
                <span>/</span>
                <span>Overview</span>
              </div>
              <span className="font-mono text-[11px] text-[#71717A] tabular-nums">
                FY 2026 · {state.branches.length} branches
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Mini Sidebar Preview */}
              <aside className="hidden lg:block lg:col-span-2 border-r border-[#E4E4E7] bg-[#FAFAF9]/60 p-3 text-xs">
                {['Overview', 'Branches', 'Sales', 'Inventory', 'Employees', 'Agreements', 'Royalties', 'Reports', 'AI Analyst'].map(
                  (label, idx) => (
                    <div
                      key={label}
                      className={`rounded-md px-2.5 py-1.5 mb-0.5 ${
                        idx === 0
                          ? 'bg-[#F3F0FC] font-medium text-[#5E3FC2]'
                          : 'text-[#71717A]'
                      }`}
                    >
                      {label}
                    </div>
                  )
                )}
              </aside>

              {/* Preview Body */}
              <div className="lg:col-span-10 p-5 sm:p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-[#18181B]">Good morning, Elena</p>
                    <p className="text-xs text-[#71717A]">Here&apos;s what&apos;s happening across your franchise network.</p>
                  </div>
                  <Link
                    to={user ? '/app/dashboard' : '/login'}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#7655D9] hover:text-[#5E3FC2] self-start sm:self-auto"
                  >
                    Launch interactive workspace
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>

                {/* Live KPI Row */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  {[
                    { label: 'Total Revenue', val: formatMoney(previewTotals.revenue, 'USD', { compact: true }) },
                    { label: 'Active Branches', val: String(previewTotals.branches) },
                    { label: 'Total Sales', val: formatNumber(previewTotals.sales) },
                    { label: 'Pending Royalties', val: formatMoney(previewTotals.pending, 'USD', { compact: true }) },
                  ].map((kpi) => (
                    <div key={kpi.label} className="rounded-lg border border-[#E4E4E7] bg-[#FAFAF9]/60 p-3.5">
                      <p className="text-[11px] font-medium text-[#71717A]">{kpi.label}</p>
                      <p className="mt-1 font-mono text-lg font-semibold text-[#18181B] tabular-nums">{kpi.val}</p>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
                  {/* Chart */}
                  <div className="xl:col-span-7 rounded-lg border border-[#E4E4E7] p-4">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-xs font-semibold text-[#18181B]">Revenue over time</p>
                      <span className="font-mono text-[11px] text-[#71717A]">Jan – Dec 2026</span>
                    </div>
                    <div className="h-[190px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={previewSeries} margin={{ top: 4, right: 6, left: -12, bottom: 0 }}>
                          <defs>
                            <linearGradient id="landRevGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#7655D9" stopOpacity={0.18} />
                              <stop offset="100%" stopColor="#7655D9" stopOpacity={0.01} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid stroke="#F4F4F5" vertical={false} />
                          <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#71717A', fontSize: 10 }} />
                          <YAxis axisLine={false} tickLine={false} tickFormatter={(v) => formatMoney(v, 'USD', { compact: true })} tick={{ fill: '#71717A', fontSize: 10 }} />
                          <Tooltip
                            content={({ active, payload, label }) => {
                              if (!active || !payload?.length) return null;
                              const d = payload[0].payload;
                              return (
                                <div className="rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-xs shadow-sm">
                                  <p className="font-medium text-[#18181B]">{label} 2026</p>
                                  <p className="font-mono text-[#7655D9] tabular-nums">
                                    {formatMoney(d.revenue, 'USD', { compact: true })}
                                  </p>
                                </div>
                              );
                            }}
                          />
                          <Area type="monotone" dataKey="revenue" stroke="#7655D9" strokeWidth={1.9} fill="url(#landRevGrad)" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Mini branch table */}
                  <div className="xl:col-span-5 rounded-lg border border-[#E4E4E7] overflow-hidden">
                    <div className="border-b border-[#E4E4E7] px-4 py-3 text-xs font-semibold text-[#18181B]">
                      Branch performance
                    </div>
                    <div className="divide-y divide-[#F4F4F5]">
                      {previewBranches.map(({ branch, summary }) => (
                        <div key={branch.id} className="flex items-center justify-between gap-2 px-4 py-2.5 text-xs">
                          <div className="min-w-0">
                            <p className="truncate font-medium text-[#18181B]">{branch.name}</p>
                            <p className="text-[11px] text-[#71717A]">{branch.city}</p>
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            <BranchStatusLabel status={branch.status} />
                            <span className="font-mono font-medium text-[#18181B] tabular-nums">
                              {formatMoney(summary.revenue, 'USD', { compact: true })}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        {/* Quiet introduction (no fake customer logos) */}
        <section className="border-y border-[#E4E4E7] bg-white">
          <div className="mx-auto max-w-6xl px-5 sm:px-8 py-14 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-5">
              <p className="text-xs font-medium text-[#7655D9]">Built for multi-location operators</p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#18181B]">
                Replace scattered spreadsheets with one reliable source of truth.
              </h2>
            </div>
            <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-6 text-sm">
              <div>
                <p className="font-semibold text-[#18181B]">Hospitality &amp; Cafes</p>
                <p className="mt-1 text-[13px] leading-relaxed text-[#71717A]">Track daily POS sales, ingredient stock, and store-level EBITDA margins.</p>
              </div>
              <div>
                <p className="font-semibold text-[#18181B]">Retail Networks</p>
                <p className="mt-1 text-[13px] leading-relaxed text-[#71717A]">Standardize royalties, merchandise inventory, and regional staffing.</p>
              </div>
              <div>
                <p className="font-semibold text-[#18181B]">Service Franchises</p>
                <p className="mt-1 text-[13px] leading-relaxed text-[#71717A]">Stay ahead of territory agreements, renewals, and franchisee compliance.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Key Platform Features */}
        <section id="features" className="mx-auto max-w-6xl scroll-mt-20 px-5 sm:px-8 py-24">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#7655D9]">Platform capabilities</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#18181B]">
              Every operational workflow, unified by design.
            </h2>
            <p className="mt-3 text-[15px] text-[#71717A]">
              From individual unit P&amp;L statements to royalty billing and inventory alerts, every module draws from the same live dataset.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              {
                icon: Building2,
                title: 'Branch Management',
                desc: 'Compare unit revenue, margins, target attainment, and staffing across regions with full branch P&L drill-downs.',
              },
              {
                icon: Landmark,
                title: 'Sales & Royalty Billing',
                desc: 'Reconcile daily settlements, calculate percentage royalties automatically, and settle overdue invoices in one click.',
              },
              {
                icon: Boxes,
                title: 'Inventory Control',
                desc: 'Monitor stock on hand against reorder thresholds across every branch with instant low-stock alerts and restock actions.',
              },
              {
                icon: FileText,
                title: 'Agreements & Renewals',
                desc: 'Track franchise territories, renewal fees, auto-renewal clauses, and upcoming expiration windows automatically.',
              },
              {
                icon: BarChart3,
                title: 'Reports & Forecasting',
                desc: 'Model same-store growth, new branch openings, and labor variance — and export clean CSV reports anytime.',
              },
              {
                icon: Sparkles,
                title: 'AI Business Analyst',
                desc: 'Ask plain-language questions about your live network metrics to identify margin compression, overdue royalties, and growth leaders.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-lg border border-[#E4E4E7] bg-white p-6 transition-colors hover:border-[#D4D4D8]"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-md bg-[#F3F0FC] text-[#7655D9]">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="mt-4 text-[15px] font-semibold text-[#18181B]">{item.title}</h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-[#71717A]">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Solutions Deep Dives */}
        <section id="solutions" className="border-t border-[#E4E4E7] bg-white scroll-mt-20">
          <div className="mx-auto max-w-6xl px-5 sm:px-8 py-24 space-y-24">
            {/* Branch Management Overview */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-5">
                <p className="text-xs font-medium text-[#7655D9]">01. Branch visibility</p>
                <h3 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-[#18181B]">
                  Understand every location before month-end close.
                </h3>
                <p className="mt-3 text-[14px] leading-relaxed text-[#71717A]">
                  Drill from consolidated network totals straight into a branch&apos;s P&amp;L, active staff roster, recent ledger entries, and plan target adjustments.
                </p>
                <ul className="mt-6 space-y-2.5 text-[13px] text-[#3F3F46]">
                  {[
                    'Automated status grading based on your EBITDA margin thresholds',
                    'Grid and sortable table views with regional scoping',
                    'Inline governance updates for managers and royalty rates',
                  ].map((pt) => (
                    <li key={pt} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 w-4 h-4 shrink-0 text-[#16A34A]" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="overflow-hidden rounded-lg border border-[#E4E4E7] bg-[#FAFAF9]">
                  <img
                    src="/src/assets/images/branch_nyc_flagship_1797657629987.jpg"
                    alt="Manhattan Bryant Flagship branch interior"
                    referrerPolicy="no-referrer"
                    className="aspect-[16/10] w-full object-cover"
                  />
                  <div className="p-3.5 flex items-center justify-between text-xs">
                    <span className="font-medium text-[#18181B]">Manhattan Flagship</span>
                    <span className="font-mono text-[#71717A]">FF-NYC-01</span>
                  </div>
                </div>
                <div className="overflow-hidden rounded-lg border border-[#E4E4E7] bg-[#FAFAF9]">
                  <img
                    src="/src/assets/images/branch_london_soho_1797657629448.jpg"
                    alt="Soho Wardour Atelier storefront"
                    referrerPolicy="no-referrer"
                    className="aspect-[16/10] w-full object-cover"
                  />
                  <div className="p-3.5 flex items-center justify-between text-xs">
                    <span className="font-medium text-[#18181B]">Soho Wardour</span>
                    <span className="font-mono text-[#71717A]">FF-LON-02</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Sales & Royalty + AI Analyst */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="rounded-lg border border-[#E4E4E7] bg-[#FAFAF9] p-8">
                <p className="text-xs font-medium text-[#7655D9]">02. Sales &amp; royalties</p>
                <h3 className="mt-2 text-2xl font-semibold tracking-tight text-[#18181B]">
                  Clean royalty billing tied directly to branch sales.
                </h3>
                <p className="mt-3 text-[14px] leading-relaxed text-[#71717A]">
                  Invoice balances reflect each branch&apos;s actual gross revenue and contract rate. Mark remittances paid or log reminders — your dashboard updates immediately.
                </p>
                <div className="mt-6 rounded-md border border-[#E4E4E7] bg-white divide-y divide-[#F4F4F5] text-xs">
                  {state.invoices.slice(0, 3).map((inv) => (
                    <div key={inv.id} className="flex items-center justify-between px-4 py-3">
                      <div>
                        <p className="font-medium text-[#18181B]">{inv.branchName}</p>
                        <p className="font-mono text-[11px] text-[#71717A]">{inv.invoiceNumber}</p>
                      </div>
                      <span className="font-mono font-medium text-[#18181B] tabular-nums">
                        {formatMoney(inv.amountDue, 'USD')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-lg border border-[#E4E4E7] bg-[#FAFAF9] p-8">
                <p className="text-xs font-medium text-[#7655D9]">03. AI business intelligence</p>
                <h3 className="mt-2 text-2xl font-semibold tracking-tight text-[#18181B]">
                  Grounded answers from your live franchise data.
                </h3>
                <p className="mt-3 text-[14px] leading-relaxed text-[#71717A]">
                  The built-in AI Analyst reads your current branch margins, pending royalty invoices, low-stock items, and expiring agreements to surface concise operational recommendations.
                </p>
                <div className="mt-6 space-y-2.5">
                  <div className="rounded-md border border-[#E4E4E7] bg-white px-4 py-3 text-xs text-[#18181B]">
                    &ldquo;Which branches need attention on margins or overdue royalties this month?&rdquo;
                  </div>
                  <div className="rounded-md border border-[#DDD6FE] bg-[#F3F0FC] px-4 py-3 text-xs text-[#3F3F46]">
                    Summarizes exact branch EBITDA percentages, overdue invoice totals, and prioritized next steps using live workspace records.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How it works + About */}
        <section id="about" className="mx-auto max-w-6xl scroll-mt-20 px-5 sm:px-8 py-24">
          <div className="max-w-xl">
            <p className="text-xs font-medium text-[#7655D9]">How it works</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#18181B]">
              Built to keep operators aligned in three steps.
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8 border-t border-[#E4E4E7] pt-10">
            {[
              { step: '01', title: 'Connect your branches', desc: 'Configure store formats, territories, staff rosters, and royalty rates inside one structured directory.' },
              { step: '02', title: 'Monitor live performance', desc: 'Review revenue trends, sales transactions, low-stock SKUs, and upcoming agreement renewals daily.' },
              { step: '03', title: 'Act with clarity', desc: 'Forecast next-year growth, resolve overdue royalties, and query the AI Analyst for board-ready insights.' },
            ].map((item) => (
              <div key={item.step}>
                <span className="font-mono text-xs font-medium text-[#7655D9]">{item.step}</span>
                <h3 className="mt-2 text-base font-semibold text-[#18181B]">{item.title}</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-[#71717A]">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Final CTA */}
        <section className="border-t border-[#E4E4E7] bg-white">
          <div className="mx-auto max-w-4xl px-5 sm:px-8 py-20 text-center">
            <h2 className="text-3xl font-semibold tracking-tight text-[#18181B]">
              Bring every branch into one clear view.
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-[15px] text-[#71717A]">
              Create your workspace in under a minute or explore the seeded multi-region franchise network immediately.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-md bg-[#7655D9] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#6445C4]"
              >
                Get Started
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/login"
                className="rounded-md border border-[#E4E4E7] bg-white px-5 py-2.5 text-sm font-medium text-[#18181B] transition-colors hover:bg-[#F4F4F5]"
              >
                Sign In
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#E4E4E7] bg-[#FAFAF9]">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 sm:px-8 py-10 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5 text-sm font-semibold text-[#18181B]">
            <BrandMark className="w-5 h-5" />
            <span>FranchaFlow AI</span>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs text-[#71717A]">
            <button onClick={() => scrollToSection('product')} className="hover:text-[#18181B]">Product</button>
            <button onClick={() => scrollToSection('features')} className="hover:text-[#18181B]">Features</button>
            <button onClick={() => scrollToSection('solutions')} className="hover:text-[#18181B]">Solutions</button>
            <Link to="/login" className="hover:text-[#18181B]">Sign In</Link>
            <Link to="/register" className="hover:text-[#18181B]">Get Started</Link>
          </div>
          <p className="text-xs text-[#A1A1AA]">© 2026 FranchaFlow AI</p>
        </div>
      </footer>
    </div>
  );
}
