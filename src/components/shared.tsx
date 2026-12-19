import React, { useState } from 'react';
import { ResponsiveContainer, LineChart, Line } from 'recharts';
import {
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Clock,
  Building2,
} from 'lucide-react';
import { AgreementStatus, Branch, BranchStatus, EmployeeStatus, TransactionStatus } from '../types';

export function BrandMark({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <rect width="28" height="28" rx="6" fill="#18181B" />
      <path
        d="M8.5 19.5V10.8L13.2 8.2V19.5M13.2 13.4L19.5 10.2V19.5"
        stroke="#FFFFFF"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="19.5" cy="10.2" r="1.4" fill="#9E82EA" />
    </svg>
  );
}

export function StatusBadge({
  tone,
  children,
}: {
  tone: 'success' | 'warning' | 'danger' | 'neutral' | 'accent';
  children: React.ReactNode;
}) {
  const styles = {
    success: 'bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]',
    warning: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
    danger: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',
    neutral: 'bg-[#F4F4F5] text-[#52525B] border-[#E4E4E7]',
    accent: 'bg-[#F3F0FC] text-[#5E3FC2] border-[#DDD6FE]',
  }[tone];

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap shrink-0 ${styles}`}
    >
      {children}
    </span>
  );
}

export function BranchStatusLabel({ status }: { status: BranchStatus }) {
  if (status === 'optimal') {
    return (
      <StatusBadge tone="success">
        <CheckCircle2 className="w-3 h-3" />
        Optimal
      </StatusBadge>
    );
  }
  if (status === 'watchlist') {
    return (
      <StatusBadge tone="warning">
        <AlertTriangle className="w-3 h-3" />
        Watchlist
      </StatusBadge>
    );
  }
  return (
    <StatusBadge tone="danger">
      <AlertCircle className="w-3 h-3" />
      Needs Review
    </StatusBadge>
  );
}

export function TxStatusLabel({ status }: { status: TransactionStatus }) {
  if (status === 'Settled') {
    return (
      <StatusBadge tone="success">
        <CheckCircle2 className="w-3 h-3" />
        Settled
      </StatusBadge>
    );
  }
  if (status === 'Pending') {
    return (
      <StatusBadge tone="warning">
        <Clock className="w-3 h-3" />
        Pending
      </StatusBadge>
    );
  }
  return (
    <StatusBadge tone="danger">
      <AlertCircle className="w-3 h-3" />
      Overdue
    </StatusBadge>
  );
}

export function AgreementStatusLabel({ status }: { status: AgreementStatus }) {
  if (status === 'Active') return <StatusBadge tone="success">Active</StatusBadge>;
  if (status === 'Renewal Due') return <StatusBadge tone="warning">Renewal Due</StatusBadge>;
  return <StatusBadge tone="danger">Expired</StatusBadge>;
}

export function EmployeeStatusLabel({ status }: { status: EmployeeStatus }) {
  if (status === 'Active') return <StatusBadge tone="success">Active</StatusBadge>;
  if (status === 'Onboarding') return <StatusBadge tone="accent">Onboarding</StatusBadge>;
  return <StatusBadge tone="warning">On Leave</StatusBadge>;
}

export function Sparkline({
  data,
  color = '#7655D9',
  height = 30,
}: {
  data: number[];
  color?: string;
  height?: number;
}) {
  const chartData = data.map((v, i) => ({ i, v }));
  return (
    <div style={{ width: '100%', height }} className="min-w-0">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 2, right: 2, left: 2, bottom: 2 }}>
          <Line
            type="monotone"
            dataKey="v"
            stroke={color}
            strokeWidth={1.6}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function BranchMedia({
  branch,
  className = 'aspect-[16/9] w-full',
}: {
  branch: Branch;
  className?: string;
}) {
  const [imgError, setImgError] = useState(false);

  if (branch.imageUrl && !imgError) {
    return (
      <div className={`relative overflow-hidden bg-[#F4F4F5] ${className}`}>
        <img
          src={branch.imageUrl}
          alt={`${branch.name} in ${branch.city}`}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
        <div className="absolute bottom-2.5 left-3 right-3 flex items-end justify-between gap-2 text-white">
          <span className="font-mono text-[11px] opacity-90 tabular-nums">{branch.code}</span>
          <span className="text-[11px] font-medium opacity-95">{branch.format}</span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-[#F4F4F5] border-b border-[#E4E4E7] ${className}`}
    >
      <div className="flex h-full w-full flex-col justify-between p-4">
        <div className="flex items-center justify-between text-[#71717A]">
          <Building2 className="w-4 h-4 text-[#7655D9]" />
          <span className="font-mono text-[11px] tabular-nums">{branch.code}</span>
        </div>
        <div className="flex items-end justify-between gap-2">
          <div>
            <p className="text-sm font-semibold text-[#18181B]">{branch.city}</p>
            <p className="text-xs text-[#71717A]">{branch.country}</p>
          </div>
          <span className="text-[11px] font-medium text-[#52525B]">{branch.format}</span>
        </div>
      </div>
    </div>
  );
}

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h2 className="text-xl font-semibold tracking-tight text-[#18181B]">{title}</h2>
        {description && (
          <p className="mt-1 text-[13px] text-[#71717A]">{description}</p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
    </div>
  );
}
