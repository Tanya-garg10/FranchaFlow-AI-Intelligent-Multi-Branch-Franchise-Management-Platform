import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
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
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getAgreementStatus, getInventoryStatus } from '../utils/analytics';
import { BrandMark } from './shared';

interface NavEntry {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}) {
  const { state } = useApp();

  const lowStockCount = state.inventory.filter((i) => getInventoryStatus(i) !== 'Healthy').length;
  const renewalCount = state.agreements.filter((a) => getAgreementStatus(a) !== 'Active').length;
  const overdueRoyalties = state.invoices.filter((i) => i.status === 'Overdue').length;

  const navItems: NavEntry[] = [
    { to: '/app/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/app/branches', label: 'Branches', icon: Building2 },
    { to: '/app/sales', label: 'Sales', icon: Receipt },
    { to: '/app/inventory', label: 'Inventory', icon: Boxes, badge: lowStockCount || undefined },
    { to: '/app/employees', label: 'Employees', icon: Users },
    { to: '/app/agreements', label: 'Agreements', icon: FileText, badge: renewalCount || undefined },
    { to: '/app/royalties', label: 'Royalties', icon: Landmark, badge: overdueRoyalties || undefined },
    { to: '/app/reports', label: 'Reports', icon: BarChart3 },
    { to: '/app/ai-analyst', label: 'AI Analyst', icon: Sparkles },
    { to: '/app/settings', label: 'Settings', icon: Settings },
  ];

  const renderInner = (isCollapsed: boolean) => (
    <div className="flex h-full flex-col bg-white border-r border-[#E4E4E7]">
      {/* Brand + Collapse */}
      <div
        className={`flex h-14 shrink-0 items-center border-b border-[#E4E4E7] ${
          isCollapsed ? 'justify-center px-2' : 'justify-between px-4'
        }`}
      >
        <Link
          to="/app/dashboard"
          onClick={onCloseMobile}
          className="flex items-center gap-2.5 text-[14px] font-semibold tracking-tight text-[#18181B] whitespace-nowrap shrink-0"
        >
          <BrandMark className="w-6 h-6 shrink-0" />
          {!isCollapsed && <span>FranchaFlow AI</span>}
        </Link>

        {!isCollapsed && (
          <button
            onClick={onToggleCollapse}
            aria-label="Collapse sidebar"
            className="hidden lg:inline-flex rounded-md p-1 text-[#71717A] hover:bg-[#F4F4F5] hover:text-[#18181B]"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        )}

        <button
          onClick={onCloseMobile}
          aria-label="Close sidebar"
          className="lg:hidden rounded-md p-1 text-[#71717A] hover:bg-[#F4F4F5] hover:text-[#18181B]"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Navigation */}
      <nav aria-label="Application navigation" className="flex-1 overflow-y-auto px-2.5 py-3 space-y-0.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onCloseMobile}
              title={isCollapsed ? item.label : undefined}
              className={({ isActive }) =>
                `group flex items-center rounded-md text-[13px] font-medium transition-colors whitespace-nowrap ${
                  isCollapsed ? 'justify-center px-2 py-2' : 'justify-between px-2.5 py-2'
                } ${
                  isActive
                    ? 'bg-[#F3F0FC] text-[#5E3FC2]'
                    : 'text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#18181B]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-[#7655D9]' : 'text-[#71717A] group-hover:text-[#18181B]'
                      }`}
                    />
                    {!isCollapsed && <span className="truncate">{item.label}</span>}
                  </span>
                  {!isCollapsed && item.badge !== undefined && (
                    <span
                      className={`font-mono text-[11px] tabular-nums ${
                        item.to === '/app/royalties'
                          ? 'text-[#DC2626]'
                          : 'text-[#D97706]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Expand button when collapsed */}
      {isCollapsed && (
        <div className="hidden lg:flex justify-center border-t border-[#E4E4E7] p-2.5">
          <button
            onClick={onToggleCollapse}
            aria-label="Expand sidebar"
            className="rounded-md p-1.5 text-[#71717A] hover:bg-[#F4F4F5] hover:text-[#18181B]"
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Quiet Org Footer */}
      {!isCollapsed && (
        <div className="shrink-0 border-t border-[#E4E4E7] px-4 py-3">
          <p className="truncate text-xs font-medium text-[#18181B]">
            {state.settings.organizationName}
          </p>
          <p className="mt-0.5 text-[11px] text-[#71717A]">
            {state.branches.length} branches · {state.settings.currency}
          </p>
        </div>
      )}
    </div>
  );

  return (
    <>
      <aside
        className={`hidden lg:block shrink-0 transition-[width] duration-200 ease-out ${
          collapsed ? 'w-[64px]' : 'w-[236px]'
        }`}
      >
        <div className="sticky top-0 h-screen">{renderInner(collapsed)}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/35 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-[248px] max-w-[82vw]">
            {renderInner(false)}
          </aside>
        </div>
      )}
    </>
  );
}
