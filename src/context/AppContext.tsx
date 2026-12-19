import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import {
  AppState,
  AuthUser,
  Branch,
  BranchRegion,
  Employee,
  FranchiseAgreement,
  InventoryItem,
  Region,
  StoredAccount,
  TimeRange,
  ToastMessage,
  Transaction,
  UserRole,
  WorkspaceSettings,
} from '../types';
import { DEMO_ACCOUNTS, INITIAL_STATE } from '../data/seedData';
import { deriveBranchStatus } from '../utils/analytics';

const STATE_STORAGE_KEY = 'franchaflow_state_v2';
const ACCOUNTS_STORAGE_KEY = 'franchaflow_accounts_v2';
const SESSION_STORAGE_KEY = 'franchaflow_session_v2';

interface NewBranchInput {
  name: string;
  city: string;
  country: string;
  region: BranchRegion;
  format: Branch['format'];
  manager: string;
  managerEmail: string;
  sqft: number;
  staffCount: number;
  monthlyRevenueBase: number;
  royaltyRatePct: number;
}

interface NewTransactionInput {
  date: string;
  branchId: string;
  type: Transaction['type'];
  category: string;
  counterparty: string;
  description: string;
  amount: number;
  status: Transaction['status'];
}

interface NewInventoryInput {
  sku: string;
  name: string;
  branchId: string;
  category: InventoryItem['category'];
  supplier: string;
  unit: string;
  onHand: number;
  reorderPoint: number;
  unitCost: number;
}

interface NewEmployeeInput {
  name: string;
  email: string;
  role: string;
  branchId: string;
  shift: Employee['shift'];
  employmentType: Employee['employmentType'];
  annualComp: number;
}

interface NewAgreementInput {
  branchId: string;
  franchiseeEntity: string;
  territory: string;
  startDate: string;
  endDate: string;
  royaltyRatePct: number;
  marketingFeePct: number;
  renewalFee: number;
  autoRenew: boolean;
}

interface AuthResult {
  ok: boolean;
  error?: string;
  user?: AuthUser;
}

interface AppContextValue {
  // Auth
  user: AuthUser | null;
  login: (email: string, password: string) => AuthResult;
  register: (input: {
    name: string;
    organization: string;
    email: string;
    password: string;
    role: UserRole;
  }) => AuthResult;
  logout: () => void;

  // Data state
  state: AppState;
  timeRange: TimeRange;
  setTimeRange: (range: TimeRange) => void;
  region: Region;
  setRegion: (region: Region) => void;

  // UI overlays
  selectedBranchId: string | null;
  setSelectedBranchId: (id: string | null) => void;
  selectedTransactionId: string | null;
  setSelectedTransactionId: (id: string | null) => void;
  isAddBranchOpen: boolean;
  setIsAddBranchOpen: (open: boolean) => void;
  isNewTxOpen: boolean;
  setIsNewTxOpen: (open: boolean) => void;
  isCommandOpen: boolean;
  setIsCommandOpen: (open: boolean) => void;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  pushToast: (title: string, description?: string, tone?: ToastMessage['tone']) => void;

  // CRUD actions
  addBranch: (input: NewBranchInput) => void;
  updateBranch: (
    id: string,
    patch: Partial<Pick<Branch, 'manager' | 'managerEmail' | 'status' | 'royaltyRate' | 'staffCount'>>
  ) => void;
  updateBranchTargetMultiplier: (id: string, factor: number) => void;
  deleteBranch: (id: string) => void;
  addTransaction: (input: NewTransactionInput) => void;
  markInvoicePaid: (invoiceId: string) => void;
  sendInvoiceReminder: (invoiceId: string) => void;
  restockInventory: (itemId: string, addQty: number) => void;
  addInventoryItem: (input: NewInventoryInput) => void;
  addEmployee: (input: NewEmployeeInput) => void;
  toggleEmployeeStatus: (id: string, status: Employee['status']) => void;
  renewAgreement: (id: string, years?: number) => void;
  addAgreement: (input: NewAgreementInput) => void;
  updateSettings: (patch: Partial<WorkspaceSettings>) => void;
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STATE_STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed?.branches?.length || !parsed?.inventory || !parsed?.employees || !parsed?.agreements) {
      return INITIAL_STATE;
    }
    const seedImages = new Map(
      INITIAL_STATE.branches.map((b) => [b.id, b.imageUrl])
    );
    return {
      ...parsed,
      branches: parsed.branches.map((b) => ({
        ...b,
        imageUrl: b.imageUrl || seedImages.get(b.id),
      })),
    };
  } catch {
    return INITIAL_STATE;
  }
}

function loadAccounts(): StoredAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_STORAGE_KEY);
    if (!raw) return DEMO_ACCOUNTS;
    const parsed = JSON.parse(raw) as StoredAccount[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEMO_ACCOUNTS;
  } catch {
    return DEMO_ACCOUNTS;
  }
}

function loadSession(): AuthUser | null {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthUser;
    return parsed?.email ? parsed : null;
  } catch {
    return null;
  }
}

function stripPassword(account: StoredAccount): AuthUser {
  const { password: _pw, ...user } = account;
  return user;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [accounts, setAccounts] = useState<StoredAccount[]>(loadAccounts);
  const [user, setUser] = useState<AuthUser | null>(loadSession);
  const [state, setState] = useState<AppState>(loadState);
  const [timeRange, setTimeRange] = useState<TimeRange>('12M');
  const [region, setRegion] = useState<Region>('All Regions');
  const [selectedBranchId, setSelectedBranchId] = useState<string | null>(null);
  const [selectedTransactionId, setSelectedTransactionId] = useState<string | null>(null);
  const [isAddBranchOpen, setIsAddBranchOpen] = useState(false);
  const [isNewTxOpen, setIsNewTxOpen] = useState(false);
  const [isCommandOpen, setIsCommandOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota
    }
  }, [state]);

  useEffect(() => {
    try {
      localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));
    } catch {
      // ignore
    }
  }, [accounts]);

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(SESSION_STORAGE_KEY);
      }
    } catch {
      // ignore
    }
  }, [user]);

  const pushToast = useCallback(
    (title: string, description?: string, tone: ToastMessage['tone'] = 'neutral') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const login = useCallback(
    (email: string, password: string): AuthResult => {
      const norm = email.trim().toLowerCase();
      const found = accounts.find((a) => a.email.toLowerCase() === norm);
      if (!found || found.password !== password) {
        return { ok: false, error: 'Invalid email or password. Try the demo account below.' };
      }
      const nextUser = stripPassword(found);
      setUser(nextUser);
      setRegion(nextUser.assignedRegion);
      return { ok: true, user: nextUser };
    },
    [accounts]
  );

  const register = useCallback(
    (input: {
      name: string;
      organization: string;
      email: string;
      password: string;
      role: UserRole;
    }): AuthResult => {
      const norm = input.email.trim().toLowerCase();
      if (accounts.some((a) => a.email.toLowerCase() === norm)) {
        return { ok: false, error: 'An account with this email already exists.' };
      }
      const account: StoredAccount = {
        id: `usr-${Date.now().toString(36)}`,
        name: input.name.trim(),
        email: norm,
        password: input.password,
        role: input.role,
        organization: input.organization.trim() || 'FranchaFlow Hospitality Group',
        assignedRegion: input.role === 'Regional Manager' ? 'North America' : 'All Regions',
      };
      setAccounts((prev) => [...prev, account]);
      const nextUser = stripPassword(account);
      setUser(nextUser);
      setRegion(nextUser.assignedRegion);
      setState((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          organizationName: account.organization,
        },
      }));
      return { ok: true, user: nextUser };
    },
    [accounts]
  );

  const logout = useCallback(() => {
    setUser(null);
    setSelectedBranchId(null);
    setSelectedTransactionId(null);
    setIsCommandOpen(false);
    setRegion('All Regions');
  }, []);

  const addBranch = useCallback(
    (input: NewBranchInput) => {
      const codePrefix = input.city.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || 'BRN';
      const idx = state.branches.length + 1;
      const newId = `br-${codePrefix.toLowerCase()}-${Date.now().toString(36).slice(-4)}`;
      const months = state.branches[0]?.monthly.map((m) => m) ?? [];
      const monthly = months.map((m, i) => {
        const factor = 0.88 + i * 0.018 + Math.sin(i * 1.2) * 0.03;
        const revenue = Math.round(input.monthlyRevenueBase * factor);
        return {
          month: m.month,
          fullDate: m.fullDate,
          revenue,
          cogs: Math.round(revenue * 0.29),
          labor: Math.round(revenue * 0.26),
          rent: Math.round(input.monthlyRevenueBase * 0.13),
          otherOpex: Math.round(revenue * 0.095),
          orders: Math.round(revenue / 22.5),
          target: Math.round(revenue * 0.98),
        };
      });

      const newBranch: Branch = {
        id: newId,
        code: `FF-${codePrefix}-${String(idx).padStart(2, '0')}`,
        name: input.name,
        city: input.city,
        country: input.country,
        region: input.region,
        manager: input.manager,
        managerEmail: input.managerEmail,
        openedDate: new Date().toISOString().slice(0, 10),
        format: input.format,
        sqft: input.sqft,
        staffCount: input.staffCount,
        royaltyRate: input.royaltyRatePct / 100,
        status: 'optimal',
        monthly,
      };
      newBranch.status = deriveBranchStatus(newBranch, state.settings);

      const latestRev = monthly[monthly.length - 1]?.revenue ?? input.monthlyRevenueBase;
      const invAmount = Math.round(latestRev * newBranch.royaltyRate);

      setState((prev) => ({
        ...prev,
        branches: [newBranch, ...prev.branches],
        invoices: [
          {
            id: `inv-${newId}`,
            invoiceNumber: `RF-2026-12${String(prev.invoices.length + 1).padStart(2, '0')}`,
            branchId: newId,
            branchName: newBranch.name,
            region: newBranch.region,
            period: 'Dec 2026',
            grossSales: latestRev,
            royaltyRate: newBranch.royaltyRate,
            amountDue: invAmount,
            dueDate: '2026-12-30',
            status: 'Pending',
          },
          ...prev.invoices,
        ],
      }));
      pushToast('Branch added', `${newBranch.name} (${newBranch.code}) is now active.`, 'success');
    },
    [state.branches, state.settings, pushToast]
  );

  const updateBranch = useCallback(
    (
      id: string,
      patch: Partial<Pick<Branch, 'manager' | 'managerEmail' | 'status' | 'royaltyRate' | 'staffCount'>>
    ) => {
      setState((prev) => ({
        ...prev,
        branches: prev.branches.map((b) => (b.id === id ? { ...b, ...patch } : b)),
      }));
      pushToast('Branch updated', 'Metrics and portfolio views refreshed.', 'success');
    },
    [pushToast]
  );

  const updateBranchTargetMultiplier = useCallback(
    (id: string, factor: number) => {
      setState((prev) => ({
        ...prev,
        branches: prev.branches.map((b) =>
          b.id === id
            ? { ...b, monthly: b.monthly.map((m) => ({ ...m, target: Math.round(m.revenue * factor) })) }
            : b
        ),
      }));
      pushToast('Target adjusted', 'Plan attainment recalculated.', 'success');
    },
    [pushToast]
  );

  const deleteBranch = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        branches: prev.branches.filter((b) => b.id !== id),
        invoices: prev.invoices.filter((inv) => inv.branchId !== id),
        inventory: prev.inventory.filter((i) => i.branchId !== id),
        employees: prev.employees.filter((e) => e.branchId !== id),
        agreements: prev.agreements.filter((a) => a.branchId !== id),
      }));
      setSelectedBranchId(null);
      pushToast('Branch removed', 'Portfolio records updated.', 'neutral');
    },
    [pushToast]
  );

  const addTransaction = useCallback(
    (input: NewTransactionInput) => {
      const branch = state.branches.find((b) => b.id === input.branchId);
      if (!branch) return;
      const isInflow = input.type === 'Revenue' || input.type === 'Royalty';
      const signedAmount = isInflow ? Math.abs(input.amount) : -Math.abs(input.amount);
      const tx: Transaction = {
        id: `tx-${9100 + state.transactions.length}`,
        date: input.date,
        branchId: branch.id,
        branchName: branch.name,
        region: branch.region,
        type: input.type,
        category: input.category,
        counterparty: input.counterparty,
        description: input.description,
        amount: signedAmount,
        status: input.status,
        reference: `MN-${String(Date.now()).slice(-6)}`,
      };

      setState((prev) => ({
        ...prev,
        transactions: [tx, ...prev.transactions],
        branches: prev.branches.map((b) => {
          if (b.id !== branch.id) return b;
          const monthly = [...b.monthly];
          const last = { ...monthly[monthly.length - 1] };
          if (input.type === 'Revenue') {
            last.revenue += Math.abs(input.amount);
            last.orders += Math.max(1, Math.round(Math.abs(input.amount) / 22));
          } else if (input.type === 'Inventory') {
            last.cogs += Math.abs(input.amount);
          } else if (input.type === 'Payroll') {
            last.labor += Math.abs(input.amount);
          } else if (input.type === 'Expense') {
            last.otherOpex += Math.abs(input.amount);
          }
          monthly[monthly.length - 1] = last;
          return { ...b, monthly };
        }),
      }));
      pushToast('Transaction recorded', `${tx.type} posted for ${branch.name}.`, 'success');
    },
    [state.branches, state.transactions.length, pushToast]
  );

  const markInvoicePaid = useCallback(
    (invoiceId: string) => {
      setState((prev) => {
        const inv = prev.invoices.find((i) => i.id === invoiceId);
        if (!inv || inv.status === 'Settled') return prev;
        const settledTx: Transaction = {
          id: `tx-${9100 + prev.transactions.length}`,
          date: new Date().toISOString().slice(0, 10),
          branchId: inv.branchId,
          branchName: inv.branchName,
          region: inv.region,
          type: 'Royalty',
          category: 'Monthly Royalty',
          counterparty: inv.branchName,
          description: `${inv.period} royalty settled (${inv.invoiceNumber})`,
          amount: inv.amountDue,
          status: 'Settled',
          reference: inv.invoiceNumber,
        };
        return {
          ...prev,
          invoices: prev.invoices.map((i) => (i.id === invoiceId ? { ...i, status: 'Settled' } : i)),
          transactions: [settledTx, ...prev.transactions],
        };
      });
      pushToast('Royalty marked paid', 'Ledger updated and balance cleared.', 'success');
    },
    [pushToast]
  );

  const sendInvoiceReminder = useCallback(
    (invoiceId: string) => {
      const today = new Date().toISOString().slice(0, 10);
      setState((prev) => ({
        ...prev,
        invoices: prev.invoices.map((i) => (i.id === invoiceId ? { ...i, lastReminder: today } : i)),
      }));
      pushToast('Reminder sent', 'Payment notice logged on the invoice.', 'neutral');
    },
    [pushToast]
  );

  const restockInventory = useCallback(
    (itemId: string, addQty: number) => {
      const today = '2026-12-19';
      setState((prev) => {
        const target = prev.inventory.find((i) => i.id === itemId);
        if (!target) return prev;
        return {
          ...prev,
          inventory: prev.inventory.map((i) =>
            i.id === itemId ? { ...i, onHand: i.onHand + addQty, lastRestocked: today } : i
          ),
        };
      });
      pushToast('Inventory restocked', `Added ${addQty} units to stock on hand.`, 'success');
    },
    [pushToast]
  );

  const addInventoryItem = useCallback(
    (input: NewInventoryInput) => {
      const branch = state.branches.find((b) => b.id === input.branchId);
      if (!branch) return;
      const item: InventoryItem = {
        id: `inv-${Date.now().toString(36)}`,
        sku: input.sku.trim().toUpperCase(),
        name: input.name.trim(),
        branchId: branch.id,
        branchName: branch.name,
        region: branch.region,
        category: input.category,
        supplier: input.supplier.trim(),
        unit: input.unit.trim() || 'units',
        onHand: input.onHand,
        reorderPoint: input.reorderPoint,
        unitCost: input.unitCost,
        lastRestocked: '2026-12-19',
      };
      setState((prev) => ({ ...prev, inventory: [item, ...prev.inventory] }));
      pushToast('SKU added', `${item.name} added for ${branch.city}.`, 'success');
    },
    [state.branches, pushToast]
  );

  const addEmployee = useCallback(
    (input: NewEmployeeInput) => {
      const branch = state.branches.find((b) => b.id === input.branchId);
      if (!branch) return;
      const emp: Employee = {
        id: `emp-${Date.now().toString(36)}`,
        name: input.name.trim(),
        email: input.email.trim().toLowerCase(),
        role: input.role.trim(),
        branchId: branch.id,
        branchName: branch.name,
        region: branch.region,
        shift: input.shift,
        employmentType: input.employmentType,
        annualComp: input.annualComp,
        startDate: '2026-12-19',
        status: 'Onboarding',
      };
      setState((prev) => ({
        ...prev,
        employees: [emp, ...prev.employees],
        branches: prev.branches.map((b) =>
          b.id === branch.id ? { ...b, staffCount: b.staffCount + 1 } : b
        ),
      }));
      pushToast('Employee added', `${emp.name} assigned to ${branch.name}.`, 'success');
    },
    [state.branches, pushToast]
  );

  const toggleEmployeeStatus = useCallback(
    (id: string, status: Employee['status']) => {
      setState((prev) => ({
        ...prev,
        employees: prev.employees.map((e) => (e.id === id ? { ...e, status } : e)),
      }));
      pushToast('Employee status updated', `Status changed to ${status}.`, 'neutral');
    },
    [pushToast]
  );

  const renewAgreement = useCallback(
    (id: string, years = 3) => {
      setState((prev) => ({
        ...prev,
        agreements: prev.agreements.map((a) => {
          if (a.id !== id) return a;
          const [y, m, d] = a.endDate.split('-').map(Number);
          const nextEnd = `${y + years}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
          return { ...a, endDate: nextEnd, lastSignedBy: user?.name ?? 'Elena Park' };
        }),
      }));
      pushToast('Agreement renewed', `Term extended by ${years} years.`, 'success');
    },
    [pushToast, user?.name]
  );

  const addAgreement = useCallback(
    (input: NewAgreementInput) => {
      const branch = state.branches.find((b) => b.id === input.branchId);
      if (!branch) return;
      const agr: FranchiseAgreement = {
        id: `agr-${Date.now().toString(36)}`,
        agreementNumber: `FA-2026-${String(state.agreements.length + 1).padStart(3, '0')}`,
        branchId: branch.id,
        branchName: branch.name,
        franchiseeEntity: input.franchiseeEntity.trim(),
        region: branch.region,
        territory: input.territory.trim(),
        startDate: input.startDate,
        endDate: input.endDate,
        royaltyRate: input.royaltyRatePct / 100,
        marketingFeeRate: input.marketingFeePct / 100,
        renewalFee: input.renewalFee,
        autoRenew: input.autoRenew,
        lastSignedBy: user?.name ?? 'Elena Park',
      };
      setState((prev) => ({ ...prev, agreements: [agr, ...prev.agreements] }));
      pushToast('Agreement created', `${agr.agreementNumber} filed for ${branch.name}.`, 'success');
    },
    [state.branches, state.agreements.length, user?.name, pushToast]
  );

  const updateSettings = useCallback(
    (patch: Partial<WorkspaceSettings>) => {
      setState((prev) => {
        const nextSettings = { ...prev.settings, ...patch };
        return {
          ...prev,
          settings: nextSettings,
          branches: prev.branches.map((b) => ({
            ...b,
            status: deriveBranchStatus(b, nextSettings),
          })),
        };
      });
      pushToast('Settings saved', 'Workspace preferences and thresholds updated.', 'success');
    },
    [pushToast]
  );

  const resetDemoData = useCallback(() => {
    setState(INITIAL_STATE);
    localStorage.removeItem(STATE_STORAGE_KEY);
    setSelectedBranchId(null);
    setSelectedTransactionId(null);
    pushToast('Demo data restored', 'All records reset to initial seeded state.', 'neutral');
  }, [pushToast]);

  useEffect(() => {
    if (!user) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setIsCommandOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [user]);

  const value = useMemo<AppContextValue>(
    () => ({
      user,
      login,
      register,
      logout,
      state,
      timeRange,
      setTimeRange,
      region,
      setRegion,
      selectedBranchId,
      setSelectedBranchId,
      selectedTransactionId,
      setSelectedTransactionId,
      isAddBranchOpen,
      setIsAddBranchOpen,
      isNewTxOpen,
      setIsNewTxOpen,
      isCommandOpen,
      setIsCommandOpen,
      toasts,
      dismissToast,
      pushToast,
      addBranch,
      updateBranch,
      updateBranchTargetMultiplier,
      deleteBranch,
      addTransaction,
      markInvoicePaid,
      sendInvoiceReminder,
      restockInventory,
      addInventoryItem,
      addEmployee,
      toggleEmployeeStatus,
      renewAgreement,
      addAgreement,
      updateSettings,
      resetDemoData,
    }),
    [
      user,
      login,
      register,
      logout,
      state,
      timeRange,
      region,
      selectedBranchId,
      selectedTransactionId,
      isAddBranchOpen,
      isNewTxOpen,
      isCommandOpen,
      toasts,
      dismissToast,
      pushToast,
      addBranch,
      updateBranch,
      updateBranchTargetMultiplier,
      deleteBranch,
      addTransaction,
      markInvoicePaid,
      sendInvoiceReminder,
      restockInventory,
      addInventoryItem,
      addEmployee,
      toggleEmployeeStatus,
      renewAgreement,
      addAgreement,
      updateSettings,
      resetDemoData,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
