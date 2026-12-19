import React, { useMemo, useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  LayoutDashboard,
  Building2,
  Receipt,
  Boxes,
  Users,
  FileText,
  Landmark,
  BarChart3,
  Sparkles,
  Settings,
  Plus,
  CornerDownLeft,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatMoney, summarizeBranch } from '../utils/analytics';

export function CommandPalette() {
  const {
    state,
    isCommandOpen,
    setIsCommandOpen,
    setSelectedBranchId,
    setIsAddBranchOpen,
    setIsNewTxOpen,
  } = useApp();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isCommandOpen) {
      setQuery('');
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [isCommandOpen]);

  const items = useMemo(() => {
    type CommandItem = {
      id: string;
      group: string;
      label: string;
      meta?: string;
      icon: React.ComponentType<{ className?: string }>;
      run: () => void;
    };
    const q = query.trim().toLowerCase();
    const pages: CommandItem[] = [
      { id: 'p-dash', group: 'Pages', label: 'Overview', icon: LayoutDashboard, run: () => navigate('/app/dashboard') },
      { id: 'p-br', group: 'Pages', label: 'Branches', icon: Building2, run: () => navigate('/app/branches') },
      { id: 'p-sa', group: 'Pages', label: 'Sales', icon: Receipt, run: () => navigate('/app/sales') },
      { id: 'p-inv', group: 'Pages', label: 'Inventory', icon: Boxes, run: () => navigate('/app/inventory') },
      { id: 'p-emp', group: 'Pages', label: 'Employees', icon: Users, run: () => navigate('/app/employees') },
      { id: 'p-agr', group: 'Pages', label: 'Agreements', icon: FileText, run: () => navigate('/app/agreements') },
      { id: 'p-roy', group: 'Pages', label: 'Royalties', icon: Landmark, run: () => navigate('/app/royalties') },
      { id: 'p-rep', group: 'Pages', label: 'Reports', icon: BarChart3, run: () => navigate('/app/reports') },
      { id: 'p-ai', group: 'Pages', label: 'AI Analyst', icon: Sparkles, run: () => navigate('/app/ai-analyst') },
      { id: 'p-set', group: 'Pages', label: 'Settings', icon: Settings, run: () => navigate('/app/settings') },
    ];

    const actions: CommandItem[] = [
      { id: 'a-branch', group: 'Actions', label: 'Add New Branch', icon: Plus, run: () => setIsAddBranchOpen(true) },
      { id: 'a-tx', group: 'Actions', label: 'Record Sale / Transaction', icon: Plus, run: () => setIsNewTxOpen(true) },
    ];

    const branchItems: CommandItem[] = state.branches.map((b) => {
      const s = summarizeBranch(b, '30D');
      return {
        id: `b-${b.id}`,
        group: 'Branches',
        label: `${b.name} (${b.city})`,
        meta: `${formatMoney(s.revenue, state.settings.currency, { compact: true })} / 30D`,
        icon: Building2,
        run: () => {
          navigate('/app/branches');
          setSelectedBranchId(b.id);
        },
      };
    });

    const all: CommandItem[] = [...actions, ...pages, ...branchItems];
    if (!q) return all.slice(0, 14);
    return all.filter(
      (i) => i.label.toLowerCase().includes(q) || i.group.toLowerCase().includes(q)
    );
  }, [query, state.branches, state.settings.currency, navigate, setSelectedBranchId, setIsAddBranchOpen, setIsNewTxOpen]);

  if (!isCommandOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]"
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
    >
      <div
        className="fixed inset-0 bg-black/30 backdrop-blur-[1px]"
        onClick={() => setIsCommandOpen(false)}
      />
      <div className="relative z-10 w-full max-w-lg overflow-hidden rounded-xl border border-[#E4E4E7] bg-white shadow-xl">
        <div className="flex items-center gap-3 border-b border-[#E4E4E7] px-4 py-3">
          <Search className="w-4 h-4 shrink-0 text-[#71717A]" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pages, branches, or actions…"
            className="w-full bg-transparent text-sm text-[#18181B] placeholder-[#A1A1AA] outline-none"
          />
          <kbd className="font-mono text-[10px] text-[#A1A1AA]">ESC</kbd>
        </div>

        <div className="max-h-[340px] overflow-y-auto p-1.5">
          {items.length === 0 ? (
            <p className="px-3 py-8 text-center text-xs text-[#71717A]">
              No matching pages, branches, or actions found.
            </p>
          ) : (
            items.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    item.run();
                    setIsCommandOpen(false);
                  }}
                  className="flex w-full items-center justify-between gap-3 rounded-md px-3 py-2 text-left text-[13px] text-[#18181B] transition-colors hover:bg-[#F3F0FC]"
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <Icon className="w-4 h-4 shrink-0 text-[#71717A]" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  <span className="flex items-center gap-2 shrink-0 text-[11px] text-[#71717A]">
                    {item.meta ? (
                      <span className="font-mono tabular-nums">{item.meta}</span>
                    ) : (
                      <span>{item.group}</span>
                    )}
                    <CornerDownLeft className="w-3 h-3 text-[#A1A1AA]" />
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
