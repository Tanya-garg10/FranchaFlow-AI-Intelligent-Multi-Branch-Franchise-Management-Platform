import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, CheckCircle2, Info, AlertTriangle } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { Branch, BranchRegion, Transaction, TransactionType } from '../types';
import { formatMoney } from '../utils/analytics';
import { TxStatusLabel } from './shared';

const INPUT_CLS =
  'w-full rounded-md border border-[#E4E4E7] bg-white px-3 py-2 text-sm text-[#18181B] placeholder-[#A1A1AA] focus:border-[#7655D9]';

export function AddBranchModal() {
  const { isAddBranchOpen, setIsAddBranchOpen, addBranch, state } = useApp();
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('');
  const [region, setRegion] = useState<BranchRegion>('North America');
  const [format, setFormat] = useState<Branch['format']>('Boutique');
  const [manager, setManager] = useState('');
  const [managerEmail, setManagerEmail] = useState('');
  const [monthlyRevenueBase, setMonthlyRevenueBase] = useState('175000');
  const [sqft, setSqft] = useState('2400');
  const [staffCount, setStaffCount] = useState('18');
  const [royaltyRatePct, setRoyaltyRatePct] = useState(String(state.settings.defaultRoyaltyRate));

  if (!isAddBranchOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !city.trim() || !country.trim() || !manager.trim()) return;
    addBranch({
      name: name.trim(),
      city: city.trim(),
      country: country.trim(),
      region,
      format,
      manager: manager.trim(),
      managerEmail:
        managerEmail.trim() ||
        `${manager.trim().toLowerCase().replace(/\s+/g, '.')}@franchaflow.io`,
      sqft: Math.max(600, Number(sqft) || 2400),
      staffCount: Math.max(4, Number(staffCount) || 18),
      monthlyRevenueBase: Math.max(30000, Number(monthlyRevenueBase) || 175000),
      royaltyRatePct: Math.min(15, Math.max(1, Number(royaltyRatePct) || 6.5)),
    });
    setName('');
    setCity('');
    setCountry('');
    setManager('');
    setManagerEmail('');
    setIsAddBranchOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Add branch">
      <div className="fixed inset-0 bg-black/30 backdrop-blur-[1px]" onClick={() => setIsAddBranchOpen(false)} />
      <div className="relative z-10 w-full max-w-lg rounded-xl border border-[#E4E4E7] bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E4E4E7]">
          <div>
            <h2 className="text-base font-semibold text-[#18181B]">Add Franchise Branch</h2>
            <p className="mt-0.5 text-xs text-[#71717A]">
              Adds the location and generates its initial royalty schedule.
            </p>
          </div>
          <button onClick={() => setIsAddBranchOpen(false)} aria-label="Close modal" className="rounded-md p-1 text-[#71717A] hover:bg-[#F4F4F5] hover:text-[#18181B]">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="block sm:col-span-2">
              <span className="mb-1 block text-xs font-medium text-[#3F3F46]">Branch Name</span>
              <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Austin South Congress Flagship" className={INPUT_CLS} />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-[#3F3F46]">City</span>
              <input required value={city} onChange={(e) => setCity(e.target.value)} placeholder="Austin" className={INPUT_CLS} />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-[#3F3F46]">Country</span>
              <input required value={country} onChange={(e) => setCountry(e.target.value)} placeholder="United States" className={INPUT_CLS} />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-[#3F3F46]">Region</span>
              <select value={region} onChange={(e) => setRegion(e.target.value as BranchRegion)} className={INPUT_CLS}>
                <option value="North America">North America</option>
                <option value="EMEA">EMEA</option>
                <option value="APAC">APAC</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-[#3F3F46]">Store Format</span>
              <select value={format} onChange={(e) => setFormat(e.target.value as Branch['format'])} className={INPUT_CLS}>
                <option value="Flagship">Flagship</option>
                <option value="Boutique">Boutique</option>
                <option value="Bistro">Bistro</option>
                <option value="Urban Express">Urban Express</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-[#3F3F46]">General Manager</span>
              <input required value={manager} onChange={(e) => setManager(e.target.value)} placeholder="Clara Bennett" className={INPUT_CLS} />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-[#3F3F46]">Manager Email</span>
              <input type="email" value={managerEmail} onChange={(e) => setManagerEmail(e.target.value)} placeholder="c.bennett@franchaflow.io" className={INPUT_CLS} />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-[#3F3F46]">Est. Monthly Sales (USD)</span>
              <input type="number" min={30000} step={5000} value={monthlyRevenueBase} onChange={(e) => setMonthlyRevenueBase(e.target.value)} className={`${INPUT_CLS} font-mono tabular-nums`} />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-[#3F3F46]">Royalty Rate (%)</span>
              <input type="number" min={1} max={15} step={0.5} value={royaltyRatePct} onChange={(e) => setRoyaltyRatePct(e.target.value)} className={`${INPUT_CLS} font-mono tabular-nums`} />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-[#3F3F46]">Area (sq ft)</span>
              <input type="number" min={600} value={sqft} onChange={(e) => setSqft(e.target.value)} className={`${INPUT_CLS} font-mono tabular-nums`} />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-[#3F3F46]">Team Headcount</span>
              <input type="number" min={4} value={staffCount} onChange={(e) => setStaffCount(e.target.value)} className={`${INPUT_CLS} font-mono tabular-nums`} />
            </label>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E4E4E7]">
            <button type="button" onClick={() => setIsAddBranchOpen(false)} className="rounded-md border border-[#E4E4E7] px-3.5 py-2 text-xs font-medium text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#18181B]">
              Cancel
            </button>
            <button type="submit" className="rounded-md bg-[#7655D9] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#6445C4]">
              Save Branch
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function NewTransactionModal() {
  const { isNewTxOpen, setIsNewTxOpen, state, addTransaction } = useApp();
  const [branchId, setBranchId] = useState(state.branches[0]?.id ?? '');
  const [type, setType] = useState<TransactionType>('Revenue');
  const [category, setCategory] = useState('POS Settlement');
  const [counterparty, setCounterparty] = useState('');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('4500');
  const [status, setStatus] = useState<Transaction['status']>('Settled');
  const [date, setDate] = useState('2026-12-19');

  if (!isNewTxOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(amount);
    if (!branchId || !counterparty.trim() || !numeric || numeric <= 0) return;
    addTransaction({
      date,
      branchId,
      type,
      category: category.trim() || type,
      counterparty: counterparty.trim(),
      description: description.trim() || `${type} recorded via workspace ledger`,
      amount: numeric,
      status,
    });
    setCounterparty('');
    setDescription('');
    setAmount('4500');
    setIsNewTxOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Record transaction">
      <div className="fixed inset-0 bg-black/30 backdrop-blur-[1px]" onClick={() => setIsNewTxOpen(false)} />
      <div className="relative z-10 w-full max-w-md rounded-xl border border-[#E4E4E7] bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E4E4E7]">
          <div>
            <h2 className="text-base font-semibold text-[#18181B]">New Transaction</h2>
            <p className="mt-0.5 text-xs text-[#71717A]">Updates sales ledger and branch financials live.</p>
          </div>
          <button onClick={() => setIsNewTxOpen(false)} aria-label="Close modal" className="rounded-md p-1 text-[#71717A] hover:bg-[#F4F4F5] hover:text-[#18181B]">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <label className="block col-span-2">
              <span className="mb-1 block text-xs font-medium text-[#3F3F46]">Branch</span>
              <select value={branchId} onChange={(e) => setBranchId(e.target.value)} className={INPUT_CLS}>
                {state.branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} ({b.city})
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-[#3F3F46]">Type</span>
              <select value={type} onChange={(e) => setType(e.target.value as TransactionType)} className={INPUT_CLS}>
                <option value="Revenue">Revenue</option>
                <option value="Royalty">Royalty</option>
                <option value="Inventory">Inventory</option>
                <option value="Payroll">Payroll</option>
                <option value="Expense">Expense</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-[#3F3F46]">Status</span>
              <select value={status} onChange={(e) => setStatus(e.target.value as Transaction['status'])} className={INPUT_CLS}>
                <option value="Settled">Settled</option>
                <option value="Pending">Pending</option>
                <option value="Overdue">Overdue</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-[#3F3F46]">Amount (USD)</span>
              <input type="number" required min={1} step={0.01} value={amount} onChange={(e) => setAmount(e.target.value)} className={`${INPUT_CLS} font-mono tabular-nums`} />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-[#3F3F46]">Date</span>
              <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} className={`${INPUT_CLS} font-mono`} />
            </label>
            <label className="block col-span-2">
              <span className="mb-1 block text-xs font-medium text-[#3F3F46]">Counterparty</span>
              <input required value={counterparty} onChange={(e) => setCounterparty(e.target.value)} placeholder="e.g., Stripe Terminal Batch" className={INPUT_CLS} />
            </label>
            <label className="block col-span-2">
              <span className="mb-1 block text-xs font-medium text-[#3F3F46]">Category</span>
              <input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="e.g., POS Settlement" className={INPUT_CLS} />
            </label>
            <label className="block col-span-2">
              <span className="mb-1 block text-xs font-medium text-[#3F3F46]">Description</span>
              <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Optional memo" className={INPUT_CLS} />
            </label>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E4E4E7]">
            <button type="button" onClick={() => setIsNewTxOpen(false)} className="rounded-md border border-[#E4E4E7] px-3.5 py-2 text-xs font-medium text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#18181B]">
              Cancel
            </button>
            <button type="submit" className="rounded-md bg-[#7655D9] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#6445C4]">
              Post Entry
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function TransactionDrawer() {
  const { state, selectedTransactionId, setSelectedTransactionId, setSelectedBranchId } = useApp();
  const navigate = useNavigate();
  const tx = state.transactions.find((t) => t.id === selectedTransactionId);

  return (
    <AnimatePresence>
      {tx && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Transaction details">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 bg-black/25 backdrop-blur-[1px]"
            onClick={() => setSelectedTransactionId(null)}
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#E4E4E7] bg-white p-6 shadow-xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#E4E4E7] pb-4">
              <div>
                <p className="font-mono text-xs text-[#71717A]">{tx.reference}</p>
                <h2 className="mt-1 text-lg font-semibold text-[#18181B]">{tx.type} Entry</h2>
              </div>
              <button onClick={() => setSelectedTransactionId(null)} aria-label="Close drawer" className="rounded-md p-1 text-[#71717A] hover:bg-[#F4F4F5] hover:text-[#18181B]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="py-5 border-b border-[#E4E4E7]">
              <p className="text-xs text-[#71717A]">Net Amount</p>
              <p className="mt-1 font-mono text-3xl font-semibold text-[#18181B] tabular-nums">
                {formatMoney(tx.amount, state.settings.currency, { signed: true })}
              </p>
              <div className="mt-2.5">
                <TxStatusLabel status={tx.status} />
              </div>
            </div>

            <dl className="flex-1 divide-y divide-[#F4F4F5] overflow-y-auto py-4 text-[13px]">
              {[
                ['Date', tx.date, true],
                ['Branch', tx.branchName, false],
                ['Region', tx.region, false],
                ['Counterparty', tx.counterparty, false],
                ['Category', tx.category, false],
                ['Description', tx.description, false],
                ['Ledger ID', tx.id, true],
              ].map(([label, value, isMono]) => (
                <div key={label as string} className="flex items-start justify-between gap-4 py-3">
                  <dt className="text-xs text-[#71717A] shrink-0">{label}</dt>
                  <dd className={`text-right text-[#18181B] ${isMono ? 'font-mono tabular-nums' : ''}`}>
                    {value}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="pt-4 border-t border-[#E4E4E7]">
              <button
                onClick={() => {
                  const id = tx.branchId;
                  setSelectedTransactionId(null);
                  navigate('/app/branches');
                  setSelectedBranchId(id);
                }}
                className="w-full rounded-md border border-[#E4E4E7] bg-[#FAFAF9] px-4 py-2 text-xs font-medium text-[#18181B] hover:bg-[#F4F4F5]"
              >
                Inspect Branch P&amp;L
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function ToastHost() {
  const { toasts, dismissToast } = useApp();

  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-[60] flex w-full max-w-sm flex-col gap-2">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto flex items-start gap-3 rounded-lg border border-[#E4E4E7] bg-white p-3.5 shadow-lg"
          >
            {t.tone === 'success' ? (
              <CheckCircle2 className="mt-0.5 w-4 h-4 shrink-0 text-[#16A34A]" />
            ) : t.tone === 'warning' ? (
              <AlertTriangle className="mt-0.5 w-4 h-4 shrink-0 text-[#D97706]" />
            ) : (
              <Info className="mt-0.5 w-4 h-4 shrink-0 text-[#7655D9]" />
            )}
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[#18181B]">{t.title}</p>
              {t.description && (
                <p className="mt-0.5 text-[11px] text-[#71717A]">{t.description}</p>
              )}
            </div>
            <button onClick={() => dismissToast(t.id)} aria-label="Dismiss notification" className="text-[#A1A1AA] hover:text-[#18181B]">
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
