import React, { useMemo, useState } from 'react';
import { Search, Plus, PackagePlus, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { InventoryCategory } from '../types';
import { formatMoney, getInventoryStatus } from '../utils/analytics';
import { PageHeader, StatusBadge } from './shared';

const INPUT_CLS =
  'w-full rounded-md border border-[#E4E4E7] bg-white px-3 py-2 text-sm text-[#18181B] placeholder-[#A1A1AA] focus:border-[#7655D9]';

export function InventoryView() {
  const { state, restockInventory, addInventoryItem } = useApp();
  const currency = state.settings.currency;

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Critical' | 'Low' | 'Healthy'>('All');
  const [categoryFilter, setCategoryFilter] = useState<'All' | InventoryCategory>('All');
  const [isAddOpen, setIsAddOpen] = useState(false);

  const [sku, setSku] = useState('');
  const [name, setName] = useState('');
  const [branchId, setBranchId] = useState(state.branches[0]?.id ?? '');
  const [category, setCategory] = useState<InventoryCategory>('Coffee & Beverage');
  const [supplier, setSupplier] = useState('');
  const [unit, setUnit] = useState('cases');
  const [onHand, setOnHand] = useState('20');
  const [reorderPoint, setReorderPoint] = useState('15');
  const [unitCost, setUnitCost] = useState('25');

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.inventory
      .map((item) => ({ item, status: getInventoryStatus(item) }))
      .filter((r) => (statusFilter === 'All' ? true : r.status === statusFilter))
      .filter((r) => (categoryFilter === 'All' ? true : r.item.category === categoryFilter))
      .filter((r) =>
        !q
          ? true
          : r.item.name.toLowerCase().includes(q) ||
            r.item.sku.toLowerCase().includes(q) ||
            r.item.branchName.toLowerCase().includes(q) ||
            r.item.supplier.toLowerCase().includes(q)
      )
      .sort((a, b) => {
        const order = { Critical: 0, Low: 1, Healthy: 2 };
        return order[a.status] - order[b.status];
      });
  }, [state.inventory, query, statusFilter, categoryFilter]);

  const stats = useMemo(() => {
    const critical = state.inventory.filter((i) => getInventoryStatus(i) === 'Critical').length;
    const low = state.inventory.filter((i) => getInventoryStatus(i) === 'Low').length;
    const totalValue = state.inventory.reduce((sum, i) => sum + i.onHand * i.unitCost, 0);
    return { total: state.inventory.length, critical, low, totalValue };
  }, [state.inventory]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sku.trim() || !name.trim() || !branchId) return;
    addInventoryItem({
      sku,
      name,
      branchId,
      category,
      supplier: supplier.trim() || 'Preferred Supplier',
      unit,
      onHand: Math.max(0, Number(onHand) || 0),
      reorderPoint: Math.max(1, Number(reorderPoint) || 10),
      unitCost: Math.max(1, Number(unitCost) || 10),
    });
    setSku('');
    setName('');
    setSupplier('');
    setIsAddOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Inventory"
        description={`${stats.critical} critical · ${stats.low} low stock · Total value ${formatMoney(stats.totalValue, currency)}`}
        actions={
          <button
            onClick={() => setIsAddOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#7655D9] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#6445C4]"
          >
            <Plus className="w-3.5 h-3.5" />
            Add SKU
          </button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-lg border border-[#E4E4E7] bg-white p-4">
          <p className="text-xs text-[#71717A]">Tracked SKUs</p>
          <p className="mt-1 font-mono text-xl font-semibold text-[#18181B] tabular-nums">{stats.total}</p>
        </div>
        <div className="rounded-lg border border-[#E4E4E7] bg-white p-4">
          <p className="text-xs text-[#71717A]">Critical Stock</p>
          <p className="mt-1 font-mono text-xl font-semibold text-[#DC2626] tabular-nums">{stats.critical}</p>
        </div>
        <div className="rounded-lg border border-[#E4E4E7] bg-white p-4">
          <p className="text-xs text-[#71717A]">Low Stock</p>
          <p className="mt-1 font-mono text-xl font-semibold text-[#D97706] tabular-nums">{stats.low}</p>
        </div>
        <div className="rounded-lg border border-[#E4E4E7] bg-white p-4">
          <p className="text-xs text-[#71717A]">Stock Value</p>
          <p className="mt-1 font-mono text-xl font-semibold text-[#18181B] tabular-nums">{formatMoney(stats.totalValue, currency, { compact: true })}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#71717A]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search SKU, item, or supplier…"
            className="w-full rounded-md border border-[#E4E4E7] bg-white py-1.5 pl-9 pr-3 text-xs text-[#18181B] placeholder-[#A1A1AA] focus:border-[#7655D9]"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center rounded-md border border-[#E4E4E7] bg-white p-0.5">
            {(['All', 'Critical', 'Low', 'Healthy'] as const).map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                  statusFilter === st ? 'bg-[#F3F0FC] text-[#5E3FC2]' : 'text-[#71717A] hover:text-[#18181B]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
          <select
            aria-label="Filter category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as 'All' | InventoryCategory)}
            className="rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-xs text-[#18181B]"
          >
            <option value="All">Category: All</option>
            <option value="Coffee & Beverage">Coffee &amp; Beverage</option>
            <option value="Dairy & Bakery">Dairy &amp; Bakery</option>
            <option value="Packaging">Packaging</option>
            <option value="Equipment Parts">Equipment Parts</option>
            <option value="Retail Goods">Retail Goods</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-lg border border-[#E4E4E7] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left">
            <thead>
              <tr className="border-b border-[#E4E4E7] bg-[#FAFAF9] text-[11px] font-medium text-[#71717A]">
                <th className="py-2.5 pl-5 pr-3">Item</th>
                <th className="py-2.5 px-3">Branch</th>
                <th className="py-2.5 px-3">Supplier</th>
                <th className="py-2.5 px-3 text-right">On Hand</th>
                <th className="py-2.5 px-3 text-right">Reorder At</th>
                <th className="py-2.5 px-3 text-right">Unit Cost</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 pl-3 pr-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4F4F5] text-[13px]">
              {rows.map(({ item, status }) => (
                <tr key={item.id} className="hover:bg-[#FAFAF9]">
                  <td className="py-3 pl-5 pr-3">
                    <p className="font-medium text-[#18181B]">{item.name}</p>
                    <p className="font-mono text-[11px] text-[#71717A]">{item.sku} · {item.category}</p>
                  </td>
                  <td className="py-3 px-3 text-[#52525B]">{item.branchName}</td>
                  <td className="py-3 px-3 text-[#71717A] text-xs">{item.supplier}</td>
                  <td className="py-3 px-3 text-right font-mono font-medium text-[#18181B] tabular-nums">
                    {item.onHand} <span className="text-[11px] text-[#71717A]">{item.unit}</span>
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-[#71717A] tabular-nums">{item.reorderPoint}</td>
                  <td className="py-3 px-3 text-right font-mono text-[#52525B] tabular-nums">{formatMoney(item.unitCost, currency)}</td>
                  <td className="py-3 px-3">
                    <StatusBadge tone={status === 'Critical' ? 'danger' : status === 'Low' ? 'warning' : 'success'}>
                      {status}
                    </StatusBadge>
                  </td>
                  <td className="py-3 pl-3 pr-5 text-right">
                    <button
                      onClick={() => restockInventory(item.id, Math.max(10, item.reorderPoint))}
                      className="inline-flex items-center gap-1 rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1 text-[11px] font-medium text-[#18181B] hover:bg-[#F3F0FC] hover:border-[#DDD6FE] hover:text-[#5E3FC2]"
                    >
                      <PackagePlus className="w-3 h-3" />
                      Restock
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add SKU Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="fixed inset-0 bg-black/30 backdrop-blur-[1px]" onClick={() => setIsAddOpen(false)} />
          <div className="relative z-10 w-full max-w-md rounded-xl border border-[#E4E4E7] bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E4E4E7] pb-3.5">
              <h2 className="text-base font-semibold text-[#18181B]">Add Inventory SKU</h2>
              <button onClick={() => setIsAddOpen(false)} className="text-[#71717A] hover:text-[#18181B]"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleAdd} className="mt-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="mb-1 block text-xs font-medium text-[#3F3F46]">SKU</span>
                  <input required value={sku} onChange={(e) => setSku(e.target.value)} placeholder="CB-BRA-10" className={`${INPUT_CLS} font-mono`} />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-medium text-[#3F3F46]">Unit</span>
                  <input value={unit} onChange={(e) => setUnit(e.target.value)} placeholder="cases" className={INPUT_CLS} />
                </label>
                <label className="block col-span-2">
                  <span className="mb-1 block text-xs font-medium text-[#3F3F46]">Item Name</span>
                  <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Brazil Cerrado Espresso Beans" className={INPUT_CLS} />
                </label>
                <label className="block col-span-2">
                  <span className="mb-1 block text-xs font-medium text-[#3F3F46]">Branch</span>
                  <select value={branchId} onChange={(e) => setBranchId(e.target.value)} className={INPUT_CLS}>
                    {state.branches.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-medium text-[#3F3F46]">Category</span>
                  <select value={category} onChange={(e) => setCategory(e.target.value as InventoryCategory)} className={INPUT_CLS}>
                    <option value="Coffee & Beverage">Coffee &amp; Beverage</option>
                    <option value="Dairy & Bakery">Dairy &amp; Bakery</option>
                    <option value="Packaging">Packaging</option>
                    <option value="Equipment Parts">Equipment Parts</option>
                    <option value="Retail Goods">Retail Goods</option>
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-medium text-[#3F3F46]">Supplier</span>
                  <input value={supplier} onChange={(e) => setSupplier(e.target.value)} placeholder="Sierra Origins" className={INPUT_CLS} />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-medium text-[#3F3F46]">On Hand</span>
                  <input type="number" min={0} value={onHand} onChange={(e) => setOnHand(e.target.value)} className={`${INPUT_CLS} font-mono`} />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-medium text-[#3F3F46]">Reorder Point</span>
                  <input type="number" min={1} value={reorderPoint} onChange={(e) => setReorderPoint(e.target.value)} className={`${INPUT_CLS} font-mono`} />
                </label>
                <label className="block col-span-2">
                  <span className="mb-1 block text-xs font-medium text-[#3F3F46]">Unit Cost (USD)</span>
                  <input type="number" min={1} value={unitCost} onChange={(e) => setUnitCost(e.target.value)} className={`${INPUT_CLS} font-mono`} />
                </label>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-[#E4E4E7]">
                <button type="button" onClick={() => setIsAddOpen(false)} className="rounded-md border border-[#E4E4E7] px-3 py-1.5 text-xs text-[#52525B]">Cancel</button>
                <button type="submit" className="rounded-md bg-[#7655D9] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#6445C4]">Save SKU</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
