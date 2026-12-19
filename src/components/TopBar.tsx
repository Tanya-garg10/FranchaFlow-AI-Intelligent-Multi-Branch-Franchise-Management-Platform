import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import {
  Menu,
  Search,
  Bell,
  ChevronDown,
  LogOut,
  Settings,
  AlertTriangle,
  FileText,
  Landmark,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { daysUntil, formatMoney, getAgreementStatus, getInventoryStatus } from '../utils/analytics';

const ROUTE_META: Record<string, { title: string; parent?: string }> = {
  '/app/dashboard': { title: 'Overview' },
  '/app/branches': { title: 'Branches' },
  '/app/sales': { title: 'Sales' },
  '/app/inventory': { title: 'Inventory' },
  '/app/employees': { title: 'Employees' },
  '/app/agreements': { title: 'Agreements' },
  '/app/royalties': { title: 'Royalties' },
  '/app/reports': { title: 'Reports' },
  '/app/ai-analyst': { title: 'AI Analyst' },
  '/app/settings': { title: 'Settings' },
};

export function TopBar({ onOpenMobile }: { onOpenMobile: () => void }) {
  const { user, logout, state, setIsCommandOpen, pushToast } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

  const [notifOpen, setNotifOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const meta = ROUTE_META[location.pathname] ?? { title: 'Overview' };

  const notifications = useMemo(() => {
    const items: Array<{ id: string; title: string; detail: string; to: string; icon: 'stock' | 'agreement' | 'royalty' }> = [];
    for (const inv of state.invoices.filter((i) => i.status === 'Overdue').slice(0, 2)) {
      items.push({
        id: `n-roy-${inv.id}`,
        title: `Overdue royalty · ${inv.branchName}`,
        detail: `${formatMoney(inv.amountDue, state.settings.currency)} due ${inv.dueDate}`,
        to: '/app/royalties',
        icon: 'royalty',
      });
    }
    for (const sku of state.inventory.filter((i) => getInventoryStatus(i) !== 'Healthy').slice(0, 2)) {
      items.push({
        id: `n-inv-${sku.id}`,
        title: `Low stock · ${sku.name}`,
        detail: `${sku.onHand} ${sku.unit} left at ${sku.branchName}`,
        to: '/app/inventory',
        icon: 'stock',
      });
    }
    for (const agr of state.agreements.filter((a) => getAgreementStatus(a) !== 'Active').slice(0, 2)) {
      items.push({
        id: `n-agr-${agr.id}`,
        title: `Renewal due · ${agr.branchName}`,
        detail: `Expires in ${daysUntil(agr.endDate)} days (${agr.endDate})`,
        to: '/app/agreements',
        icon: 'agreement',
      });
    }
    return items;
  }, [state.invoices, state.inventory, state.agreements, state.settings.currency]);

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
    pushToast('Signed out', 'You have been returned to the public website.', 'neutral');
    navigate('/', { replace: true });
  };

  const initials = (user?.name || 'EP')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-4 border-b border-[#E4E4E7] bg-white px-4 sm:px-6">
      {/* Left: Mobile toggle + Breadcrumb + Page title */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          onClick={onOpenMobile}
          aria-label="Open navigation menu"
          className="lg:hidden rounded-md border border-[#E4E4E7] p-1.5 text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#18181B]"
        >
          <Menu className="w-4 h-4" />
        </button>

        <div className="flex min-w-0 items-center gap-2 text-[13px]">
          <Link to="/app/dashboard" className="hidden sm:inline text-[#71717A] hover:text-[#18181B] whitespace-nowrap">
            FranchaFlow
          </Link>
          <span className="hidden sm:inline text-[#D4D4D8]" aria-hidden="true">/</span>
          <h1 className="truncate font-semibold text-[#18181B] whitespace-nowrap">{meta.title}</h1>
        </div>
      </div>

      {/* Right: Search, Notifications, Profile Menu */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={() => setIsCommandOpen(true)}
          className="inline-flex items-center gap-2 rounded-md border border-[#E4E4E7] bg-[#FAFAF9] px-2.5 py-1.5 text-xs text-[#71717A] transition-colors hover:bg-[#F4F4F5] hover:text-[#18181B]"
        >
          <Search className="w-3.5 h-3.5 shrink-0" />
          <span className="hidden sm:inline">Search…</span>
          <kbd className="hidden md:inline font-mono text-[10px] text-[#A1A1AA]">⌘K</kbd>
        </button>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => {
              setNotifOpen((v) => !v);
              setMenuOpen(false);
            }}
            aria-label="Open notifications"
            className="relative rounded-md border border-transparent p-2 text-[#52525B] transition-colors hover:bg-[#F4F4F5] hover:text-[#18181B]"
          >
            <Bell className="w-4 h-4" />
            {notifications.length > 0 && (
              <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[#DC2626]" />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-lg border border-[#E4E4E7] bg-white shadow-lg">
              <div className="border-b border-[#E4E4E7] px-4 py-2.5 flex items-center justify-between">
                <p className="text-xs font-semibold text-[#18181B]">Notifications</p>
                <span className="font-mono text-[11px] text-[#71717A] tabular-nums">{notifications.length} active</span>
              </div>
              <div className="max-h-80 overflow-y-auto divide-y divide-[#F4F4F5]">
                {notifications.length === 0 ? (
                  <p className="px-4 py-6 text-center text-xs text-[#71717A]">All alerts resolved.</p>
                ) : (
                  notifications.map((n) => {
                    const Icon =
                      n.icon === 'royalty' ? Landmark : n.icon === 'stock' ? AlertTriangle : FileText;
                    const color =
                      n.icon === 'royalty'
                        ? 'text-[#DC2626]'
                        : n.icon === 'stock'
                        ? 'text-[#D97706]'
                        : 'text-[#7655D9]';
                    return (
                      <button
                        key={n.id}
                        onClick={() => {
                          setNotifOpen(false);
                          navigate(n.to);
                        }}
                        className="flex w-full items-start gap-2.5 px-4 py-3 text-left transition-colors hover:bg-[#FAFAF9]"
                      >
                        <Icon className={`mt-0.5 w-4 h-4 shrink-0 ${color}`} />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-medium text-[#18181B]">{n.title}</p>
                          <p className="mt-0.5 text-[11px] text-[#71717A]">{n.detail}</p>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        {/* Profile Menu */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => {
              setMenuOpen((v) => !v);
              setNotifOpen(false);
            }}
            className="flex items-center gap-2 rounded-md border border-transparent px-1.5 py-1 transition-colors hover:bg-[#F4F4F5]"
          >
            {user?.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.name}
                referrerPolicy="no-referrer"
                className="h-7 w-7 rounded-full object-cover ring-1 ring-[#E4E4E7]"
              />
            ) : (
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F3F0FC] text-[11px] font-semibold text-[#5E3FC2]">
                {initials}
              </span>
            )}
            <span className="hidden md:inline max-w-[120px] truncate text-xs font-medium text-[#18181B]">
              {user?.name}
            </span>
            <ChevronDown className="hidden md:inline w-3.5 h-3.5 text-[#71717A]" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-60 overflow-hidden rounded-lg border border-[#E4E4E7] bg-white shadow-lg">
              <div className="border-b border-[#E4E4E7] px-3.5 py-3">
                <p className="truncate text-xs font-semibold text-[#18181B]">{user?.name}</p>
                <p className="truncate text-[11px] text-[#71717A]">{user?.email}</p>
                <p className="mt-1 text-[11px] text-[#7655D9] font-medium">
                  {user?.role} · {user?.assignedRegion}
                </p>
              </div>
              <div className="p-1.5 space-y-0.5 text-xs">
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    navigate('/app/settings');
                  }}
                  className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-[#3F3F46] hover:bg-[#F4F4F5] hover:text-[#18181B]"
                >
                  <Settings className="w-3.5 h-3.5" />
                  Account &amp; Settings
                </button>
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-[#DC2626] hover:bg-[#FEF2F2]"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
