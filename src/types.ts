export type AppRoute =
  | 'dashboard'
  | 'branches'
  | 'sales'
  | 'inventory'
  | 'employees'
  | 'agreements'
  | 'royalties'
  | 'reports'
  | 'ai-analyst'
  | 'settings';

export type TimeRange = '30D' | '90D' | '12M';

export type Region = 'All Regions' | 'North America' | 'EMEA' | 'APAC';

export type BranchRegion = Exclude<Region, 'All Regions'>;

export type BranchStatus = 'optimal' | 'watchlist' | 'review';

export type CurrencyCode = 'USD' | 'EUR' | 'GBP';

export type UserRole =
  | 'Franchise Owner'
  | 'Operations Director'
  | 'Regional Manager';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  organization: string;
  assignedRegion: Region;
  avatarUrl?: string;
}

export interface StoredAccount extends AuthUser {
  password: string;
}

export type TransactionType =
  | 'Revenue'
  | 'Royalty'
  | 'Expense'
  | 'Payroll'
  | 'Inventory';

export type TransactionStatus = 'Settled' | 'Pending' | 'Overdue';

export interface MonthlyMetric {
  month: string;
  fullDate: string;
  revenue: number;
  cogs: number;
  labor: number;
  rent: number;
  otherOpex: number;
  orders: number;
  target: number;
}

export interface Branch {
  id: string;
  code: string;
  name: string;
  city: string;
  country: string;
  region: BranchRegion;
  manager: string;
  managerEmail: string;
  openedDate: string;
  format: 'Flagship' | 'Urban Express' | 'Boutique' | 'Bistro';
  sqft: number;
  staffCount: number;
  royaltyRate: number;
  status: BranchStatus;
  imageUrl?: string;
  monthly: MonthlyMetric[];
}

export interface Transaction {
  id: string;
  date: string;
  branchId: string;
  branchName: string;
  region: BranchRegion;
  type: TransactionType;
  category: string;
  counterparty: string;
  description: string;
  amount: number;
  status: TransactionStatus;
  reference: string;
}

export interface RoyaltyInvoice {
  id: string;
  invoiceNumber: string;
  branchId: string;
  branchName: string;
  region: BranchRegion;
  period: string;
  grossSales: number;
  royaltyRate: number;
  amountDue: number;
  dueDate: string;
  status: TransactionStatus;
  lastReminder?: string;
}

export type InventoryCategory =
  | 'Coffee & Beverage'
  | 'Dairy & Bakery'
  | 'Packaging'
  | 'Equipment Parts'
  | 'Retail Goods';

export interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  branchId: string;
  branchName: string;
  region: BranchRegion;
  category: InventoryCategory;
  supplier: string;
  unit: string;
  onHand: number;
  reorderPoint: number;
  unitCost: number;
  lastRestocked: string;
}

export type EmployeeStatus = 'Active' | 'On Leave' | 'Onboarding';

export interface Employee {
  id: string;
  name: string;
  email: string;
  role: string;
  branchId: string;
  branchName: string;
  region: BranchRegion;
  shift: 'Morning' | 'Mid' | 'Evening' | 'Flexible';
  employmentType: 'Full-time' | 'Part-time';
  annualComp: number;
  startDate: string;
  status: EmployeeStatus;
}

export type AgreementStatus = 'Active' | 'Renewal Due' | 'Expired';

export interface FranchiseAgreement {
  id: string;
  agreementNumber: string;
  branchId: string;
  branchName: string;
  franchiseeEntity: string;
  region: BranchRegion;
  territory: string;
  startDate: string;
  endDate: string;
  royaltyRate: number;
  marketingFeeRate: number;
  renewalFee: number;
  autoRenew: boolean;
  lastSignedBy: string;
}

export interface WorkspaceSettings {
  organizationName: string;
  fiscalYearStart: string;
  currency: CurrencyCode;
  defaultRoyaltyRate: number;
  targetMarginPct: number;
  watchlistMarginPct: number;
  overdueThresholdDays: number;
}

export interface AppState {
  branches: Branch[];
  transactions: Transaction[];
  invoices: RoyaltyInvoice[];
  inventory: InventoryItem[];
  employees: Employee[];
  agreements: FranchiseAgreement[];
  settings: WorkspaceSettings;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone: 'neutral' | 'success' | 'warning';
}

export interface AnalystMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  error?: boolean;
}
