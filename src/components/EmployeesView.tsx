import React, { useMemo, useState } from 'react';
import { Search, Plus, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Employee, EmployeeStatus } from '../types';
import { formatMoney } from '../utils/analytics';
import { EmployeeStatusLabel, PageHeader } from './shared';

const INPUT_CLS =
  'w-full rounded-md border border-[#E4E4E7] bg-white px-3 py-2 text-sm text-[#18181B] placeholder-[#A1A1AA] focus:border-[#7655D9]';

export function EmployeesView() {
  const { state, addEmployee, toggleEmployeeStatus } = useApp();
  const currency = state.settings.currency;

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | EmployeeStatus>('All');
  const [isAddOpen, setIsAddOpen] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('Barista Specialist');
  const [branchId, setBranchId] = useState(state.branches[0]?.id ?? '');
  const [shift, setShift] = useState<Employee['shift']>('Morning');
  const [employmentType, setEmploymentType] = useState<Employee['employmentType']>('Full-time');
  const [annualComp, setAnnualComp] = useState('52000');

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.employees
      .filter((e) => (statusFilter === 'All' ? true : e.status === statusFilter))
      .filter((e) =>
        !q
          ? true
          : e.name.toLowerCase().includes(q) ||
            e.role.toLowerCase().includes(q) ||
            e.branchName.toLowerCase().includes(q) ||
            e.email.toLowerCase().includes(q)
      );
  }, [state.employees, query, statusFilter]);

  const stats = useMemo(() => {
    const active = state.employees.filter((e) => e.status === 'Active').length;
    const onboarding = state.employees.filter((e) => e.status === 'Onboarding').length;
    const totalPayroll = state.employees.reduce((s, e) => s + e.annualComp, 0);
    return { total: state.employees.length, active, onboarding, totalPayroll };
  }, [state.employees]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !branchId) return;
    addEmployee({
      name,
      email,
      role,
      branchId,
      shift,
      employmentType,
      annualComp: Math.max(18000, Number(annualComp) || 48000),
    });
    setName('');
    setEmail('');
    setIsAddOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Employees"
        description={`${stats.active} active · ${stats.onboarding} onboarding across ${state.branches.length} branches`}
        actions={
          <button
            onClick={() => setIsAddOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#7655D9] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#6445C4]"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Employee
          </button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-lg border border-[#E4E4E7] bg-white p-4">
          <p className="text-xs text-[#71717A]">Roster Records</p>
          <p className="mt-1 font-mono text-xl font-semibold text-[#18181B] tabular-nums">{stats.total}</p>
        </div>
        <div className="rounded-lg border border-[#E4E4E7] bg-white p-4">
          <p className="text-xs text-[#71717A]">Active Staff</p>
          <p className="mt-1 font-mono text-xl font-semibold text-[#16A34A] tabular-nums">{stats.active}</p>
        </div>
        <div className="rounded-lg border border-[#E4E4E7] bg-white p-4">
          <p className="text-xs text-[#71717A]">Onboarding</p>
          <p className="mt-1 font-mono text-xl font-semibold text-[#7655D9] tabular-nums">{stats.onboarding}</p>
        </div>
        <div className="rounded-lg border border-[#E4E4E7] bg-white p-4">
          <p className="text-xs text-[#71717A]">Annual Leadership Payroll</p>
          <p className="mt-1 font-mono text-xl font-semibold text-[#18181B] tabular-nums">{formatMoney(stats.totalPayroll, currency, { compact: true })}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#71717A]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, role, or branch…"
            className="w-full rounded-md border border-[#E4E4E7] bg-white py-1.5 pl-9 pr-3 text-xs text-[#18181B] placeholder-[#A1A1AA] focus:border-[#7655D9]"
          />
        </div>
        <div className="flex items-center rounded-md border border-[#E4E4E7] bg-white p-0.5 self-start">
          {(['All', 'Active', 'Onboarding', 'On Leave'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                statusFilter === st ? 'bg-[#F3F0FC] text-[#5E3FC2]' : 'text-[#71717A] hover:text-[#18181B]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-lg border border-[#E4E4E7] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left">
            <thead>
              <tr className="border-b border-[#E4E4E7] bg-[#FAFAF9] text-[11px] font-medium text-[#71717A]">
                <th className="py-2.5 pl-5 pr-3">Employee</th>
                <th className="py-2.5 px-3">Role</th>
                <th className="py-2.5 px-3">Branch</th>
                <th className="py-2.5 px-3">Shift</th>
                <th className="py-2.5 px-3 text-right">Annual Comp</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 pl-3 pr-5 text-right">Update</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4F4F5] text-[13px]">
              {rows.map((emp) => (
                <tr key={emp.id} className="hover:bg-[#FAFAF9]">
                  <td className="py-3 pl-5 pr-3">
                    <p className="font-medium text-[#18181B]">{emp.name}</p>
                    <p className="text-[11px] text-[#71717A]">{emp.email}</p>
                  </td>
                  <td className="py-3 px-3 text-[#52525B]">{emp.role}</td>
                  <td className="py-3 px-3">
                    <p className="text-[#18181B]">{emp.branchName}</p>
                    <p className="text-[11px] text-[#71717A]">{emp.region}</p>
                  </td>
                  <td className="py-3 px-3 text-xs text-[#71717A]">{emp.shift} · {emp.employmentType}</td>
                  <td className="py-3 px-3 text-right font-mono text-[#18181B] tabular-nums">{formatMoney(emp.annualComp, currency)}</td>
                  <td className="py-3 px-3"><EmployeeStatusLabel status={emp.status} /></td>
                  <td className="py-3 pl-3 pr-5 text-right">
                    <select
                      aria-label={`Status for ${emp.name}`}
                      value={emp.status}
                      onChange={(e) => toggleEmployeeStatus(emp.id, e.target.value as EmployeeStatus)}
                      className="rounded-md border border-[#E4E4E7] bg-white px-2 py-1 text-[11px] text-[#18181B]"
                    >
                      <option value="Active">Active</option>
                      <option value="Onboarding">Onboarding</option>
                      <option value="On Leave">On Leave</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Employee Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="fixed inset-0 bg-black/30 backdrop-blur-[1px]" onClick={() => setIsAddOpen(false)} />
          <div className="relative z-10 w-full max-w-md rounded-xl border border-[#E4E4E7] bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E4E4E7] pb-3.5">
              <h2 className="text-base font-semibold text-[#18181B]">Add Employee</h2>
              <button onClick={() => setIsAddOpen(false)} className="text-[#71717A] hover:text-[#18181B]"><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleAdd} className="mt-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <label className="block col-span-2">
                  <span className="mb-1 block text-xs font-medium text-[#3F3F46]">Full Name</span>
                  <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Jordan Lee" className={INPUT_CLS} />
                </label>
                <label className="block col-span-2">
                  <span className="mb-1 block text-xs font-medium text-[#3F3F46]">Work Email</span>
                  <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="j.lee@franchaflow.io" className={INPUT_CLS} />
                </label>
                <label className="block col-span-2">
                  <span className="mb-1 block text-xs font-medium text-[#3F3F46]">Role</span>
                  <input required value={role} onChange={(e) => setRole(e.target.value)} className={INPUT_CLS} />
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
                  <span className="mb-1 block text-xs font-medium text-[#3F3F46]">Shift</span>
                  <select value={shift} onChange={(e) => setShift(e.target.value as Employee['shift'])} className={INPUT_CLS}>
                    <option value="Morning">Morning</option>
                    <option value="Mid">Mid</option>
                    <option value="Evening">Evening</option>
                    <option value="Flexible">Flexible</option>
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-medium text-[#3F3F46]">Type</span>
                  <select value={employmentType} onChange={(e) => setEmploymentType(e.target.value as Employee['employmentType'])} className={INPUT_CLS}>
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                  </select>
                </label>
                <label className="block col-span-2">
                  <span className="mb-1 block text-xs font-medium text-[#3F3F46]">Annual Compensation (USD)</span>
                  <input type="number" min={18000} step={1000} value={annualComp} onChange={(e) => setAnnualComp(e.target.value)} className={`${INPUT_CLS} font-mono`} />
                </label>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-[#E4E4E7]">
                <button type="button" onClick={() => setIsAddOpen(false)} className="rounded-md border border-[#E4E4E7] px-3 py-1.5 text-xs text-[#52525B]">Cancel</button>
                <button type="submit" className="rounded-md bg-[#7655D9] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#6445C4]">Add Employee</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
