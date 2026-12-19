import React, { useMemo, useState } from 'react';
import {
  Search,
  ArrowUpDown,
  Download,
  ChevronLeft,
  ChevronRight,
  Plus,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TransactionStatus, TransactionType } from '../types';
import { exportToCSV, formatMoney } from '../utils/analytics';
import { PageHeader, TxStatusLabel } from './shared';

type SortField = 'date' | 'branchName' | 'type' | 'status' | 'amount';

export function TransactionsView() {
  const { state, setSelectedTransactionId, setIsNewTxOpen, pushToast } = useApp();
  const currency = state.settings.currency;

  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'All' | TransactionType>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | TransactionStatus>('All');
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.transactions
      .filter((t) => (typeFilter === 'All' ? true : t.type === typeFilter))
      .filter((t) => (statusFilter === 'All' ? true : t.status === statusFilter))
      .filter((t) =>
        !q
          ? true
          : t.branchName.toLowerCase().includes(q) ||
            t.counterparty.toLowerCase().includes(q) ||
            t.category.toLowerCase().includes(q) ||
            t.reference.toLowerCase().includes(q) ||
            t.description.toLowerCase().includes(q)
      )
      .sort((a, b) => {
        const mult = sortDir === 'asc' ? 1 : -1;
        if (sortField === 'amount') return (a.amount - b.amount) * mult;
        return String(a[sortField]).localeCompare(String(b[sortField])) * mult;
      });
  }, [state.transactions, typeFilter, statusFilter, query, sortField, sortDir]);

  const summary = useMemo(() => {
    const inflows = filtered.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
    const outflows = filtered.filter((t) => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0);
    return { inflows, outflows, net: inflows - outflows };
  }, [filtered]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir(field === 'amount' || field === 'date' ? 'desc' : 'asc');
    }
  };

  const handleExport = () => {
    const headers = ['Date', 'Reference', 'Branch', 'Region', 'Type', 'Category', 'Counterparty', 'Status', 'Amount (USD)'];
    const rows = filtered.map((t) => [t.date, t.reference, t.branchName, t.region, t.type, t.category, t.counterparty, t.status, t.amount]);
    exportToCSV('franchaflow-sales-ledger.csv', headers, rows);
    pushToast('Sales exported', `${filtered.length} transactions saved to CSV.`, 'success');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sales & Transactions"
        description={`${filtered.length} entries across all branches`}
        actions={
          <>
            <button
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-white px-3 py-2 text-xs font-medium text-[#18181B] hover:bg-[#F4F4F5] whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
            <button
              onClick={() => setIsNewTxOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#7655D9] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#6445C4] whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              New Entry
            </button>
          </>
        }
      />

      {/* Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-lg border border-[#E4E4E7] bg-white p-4">
          <p className="text-xs text-[#71717A]">Total Inflows</p>
          <p className="mt-1 font-mono text-xl font-semibold text-[#16A34A] tabular-nums">
            {formatMoney(summary.inflows, currency)}
          </p>
        </div>
        <div className="rounded-lg border border-[#E4E4E7] bg-white p-4">
          <p className="text-xs text-[#71717A]">Total Outflows</p>
          <p className="mt-1 font-mono text-xl font-semibold text-[#18181B] tabular-nums">
            {formatMoney(summary.outflows, currency)}
          </p>
        </div>
        <div className="rounded-lg border border-[#E4E4E7] bg-white p-4">
          <p className="text-xs text-[#71717A]">Net Cash Position</p>
          <p className="mt-1 font-mono text-xl font-semibold text-[#18181B] tabular-nums">
            {formatMoney(summary.net, currency, { signed: true })}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#71717A]" />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search branch, counterparty, or reference…"
            className="w-full rounded-md border border-[#E4E4E7] bg-white py-1.5 pl-9 pr-3 text-xs text-[#18181B] placeholder-[#A1A1AA] focus:border-[#7655D9]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center overflow-x-auto rounded-md border border-[#E4E4E7] bg-white p-0.5">
            {(['All', 'Revenue', 'Royalty', 'Inventory', 'Payroll', 'Expense'] as ('All' | TransactionType)[]).map((type) => (
              <button
                key={type}
                onClick={() => {
                  setTypeFilter(type);
                  setPage(1);
                }}
                className={`rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  typeFilter === type ? 'bg-[#F3F0FC] text-[#5E3FC2]' : 'text-[#71717A] hover:text-[#18181B]'
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as 'All' | TransactionStatus);
              setPage(1);
            }}
            className="rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-xs text-[#18181B] focus:border-[#7655D9]"
          >
            <option value="All">Status: All</option>
            <option value="Settled">Settled</option>
            <option value="Pending">Pending</option>
            <option value="Overdue">Overdue</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-lg border border-[#E4E4E7] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left">
            <thead>
              <tr className="border-b border-[#E4E4E7] bg-[#FAFAF9] text-[11px] font-medium text-[#71717A]">
                <th className="py-2.5 pl-5 pr-3">
                  <button onClick={() => toggleSort('date')} className="inline-flex items-center gap-1 hover:text-[#18181B]">Date <ArrowUpDown className="w-3 h-3" /></button>
                </th>
                <th className="py-2.5 px-3">Counterparty &amp; Ref</th>
                <th className="py-2.5 px-3">
                  <button onClick={() => toggleSort('branchName')} className="inline-flex items-center gap-1 hover:text-[#18181B]">Branch <ArrowUpDown className="w-3 h-3" /></button>
                </th>
                <th className="py-2.5 px-3">
                  <button onClick={() => toggleSort('type')} className="inline-flex items-center gap-1 hover:text-[#18181B]">Type <ArrowUpDown className="w-3 h-3" /></button>
                </th>
                <th className="py-2.5 px-3">
                  <button onClick={() => toggleSort('status')} className="inline-flex items-center gap-1 hover:text-[#18181B]">Status <ArrowUpDown className="w-3 h-3" /></button>
                </th>
                <th className="py-2.5 pl-3 pr-5 text-right">
                  <button onClick={() => toggleSort('amount')} className="inline-flex items-center gap-1 hover:text-[#18181B]">Amount <ArrowUpDown className="w-3 h-3" /></button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4F4F5] text-[13px]">
              {paged.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-xs text-[#71717A]">No transactions match the current filters.</td>
                </tr>
              ) : (
                paged.map((tx) => (
                  <tr key={tx.id} onClick={() => setSelectedTransactionId(tx.id)} className="cursor-pointer transition-colors hover:bg-[#FAFAF9]">
                    <td className="py-3 pl-5 pr-3 font-mono text-xs text-[#71717A] tabular-nums whitespace-nowrap">{tx.date}</td>
                    <td className="py-3 px-3">
                      <p className="font-medium text-[#18181B]">{tx.counterparty}</p>
                      <p className="font-mono text-[11px] text-[#71717A]">{tx.reference} · {tx.category}</p>
                    </td>
                    <td className="py-3 px-3">
                      <p className="text-[#18181B]">{tx.branchName}</p>
                      <p className="text-[11px] text-[#71717A]">{tx.region}</p>
                    </td>
                    <td className="py-3 px-3 text-[#52525B]">{tx.type}</td>
                    <td className="py-3 px-3"><TxStatusLabel status={tx.status} /></td>
                    <td className={`py-3 pl-3 pr-5 text-right font-mono font-medium tabular-nums whitespace-nowrap ${tx.amount >= 0 ? 'text-[#16A34A]' : 'text-[#18181B]'}`}>
                      {formatMoney(tx.amount, currency, { signed: true })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-[#E4E4E7] bg-[#FAFAF9] px-5 py-2.5 text-xs text-[#71717A]">
          <span className="font-mono tabular-nums">Page {safePage} of {totalPages} · {filtered.length} rows</span>
          <div className="flex items-center gap-1.5">
            <button disabled={safePage <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className="inline-flex items-center gap-1 rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1 text-xs text-[#18181B] disabled:opacity-40 hover:bg-[#F4F4F5]">
              <ChevronLeft className="w-3.5 h-3.5" /> Prev
            </button>
            <button disabled={safePage >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))} className="inline-flex items-center gap-1 rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1 text-xs text-[#18181B] disabled:opacity-40 hover:bg-[#F4F4F5]">
              Next <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
