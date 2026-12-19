import {
  AppState,
  Branch,
  Employee,
  FranchiseAgreement,
  InventoryItem,
  MonthlyMetric,
  RoyaltyInvoice,
  StoredAccount,
  Transaction,
} from '../types';

export const EXEC_AVATAR_URL =
  '/src/assets/images/avatar_exec_director_1797657628399.jpg';

export const DEMO_ACCOUNTS: StoredAccount[] = [
  {
    id: 'usr-exec-01',
    name: 'Elena Park',
    email: 'elena.park@franchaflow.io',
    password: 'Password123!',
    role: 'Operations Director',
    organization: 'FranchaFlow Hospitality Group',
    assignedRegion: 'All Regions',
    avatarUrl: EXEC_AVATAR_URL,
  },
  {
    id: 'usr-mgr-02',
    name: 'Marcus Holloway',
    email: 'marcus.holloway@franchaflow.io',
    password: 'Password123!',
    role: 'Regional Manager',
    organization: 'FranchaFlow Hospitality Group',
    assignedRegion: 'North America',
  },
];

const MONTH_LABELS = [
  { label: 'Jan', fullDate: '2026-01' },
  { label: 'Feb', fullDate: '2026-02' },
  { label: 'Mar', fullDate: '2026-03' },
  { label: 'Apr', fullDate: '2026-04' },
  { label: 'May', fullDate: '2026-05' },
  { label: 'Jun', fullDate: '2026-06' },
  { label: 'Jul', fullDate: '2026-07' },
  { label: 'Aug', fullDate: '2026-08' },
  { label: 'Sep', fullDate: '2026-09' },
  { label: 'Oct', fullDate: '2026-10' },
  { label: 'Nov', fullDate: '2026-11' },
  { label: 'Dec', fullDate: '2026-12' },
];

const SEASONALITY = [0.89, 0.86, 0.94, 0.97, 1.02, 1.06, 1.08, 1.05, 1.01, 1.07, 1.12, 1.21];

function buildMonthlySeries(
  baseRevenue: number,
  growthPctPerMonth: number,
  cogsRatio: number,
  laborRatio: number,
  rentFixed: number,
  otherOpexRatio: number,
  avgTicket: number,
  targetMultiplier: number,
  seedOffset: number
): MonthlyMetric[] {
  return MONTH_LABELS.map((m, idx) => {
    const wave = Math.sin((idx + seedOffset) * 1.45) * 0.024;
    const growth = Math.pow(1 + growthPctPerMonth, idx - 6);
    const revenue = Math.round(baseRevenue * SEASONALITY[idx] * growth * (1 + wave));
    const cogs = Math.round(revenue * (cogsRatio + Math.cos(idx + seedOffset) * 0.008));
    const labor = Math.round(revenue * (laborRatio + Math.sin(idx * 0.9 + seedOffset) * 0.007));
    const rent = Math.round(rentFixed);
    const otherOpex = Math.round(revenue * otherOpexRatio);
    const orders = Math.round(revenue / avgTicket);
    const target = Math.round(baseRevenue * SEASONALITY[idx] * growth * targetMultiplier);

    return {
      month: m.label,
      fullDate: m.fullDate,
      revenue,
      cogs,
      labor,
      rent,
      otherOpex,
      orders,
      target,
    };
  });
}

const initialBranches: Branch[] = [
  {
    id: 'br-nyc-01',
    code: 'FF-NYC-01',
    name: 'Manhattan Bryant Flagship',
    city: 'New York',
    country: 'United States',
    region: 'North America',
    manager: 'Hannah Lindqvist',
    managerEmail: 'h.lindqvist@franchaflow.io',
    openedDate: '2022-04-12',
    format: 'Flagship',
    sqft: 4850,
    staffCount: 34,
    royaltyRate: 0.065,
    status: 'optimal',
    imageUrl: '/src/assets/images/branch_nyc_flagship_1797657629987.jpg',
    monthly: buildMonthlySeries(318000, 0.015, 0.285, 0.255, 39500, 0.095, 24.8, 0.96, 1),
  },
  {
    id: 'br-lon-02',
    code: 'FF-LON-02',
    name: 'Soho Wardour Atelier',
    city: 'London',
    country: 'United Kingdom',
    region: 'EMEA',
    manager: 'Oliver Bramwell',
    managerEmail: 'o.bramwell@franchaflow.io',
    openedDate: '2022-09-19',
    format: 'Boutique',
    sqft: 2940,
    staffCount: 22,
    royaltyRate: 0.065,
    status: 'optimal',
    imageUrl: '/src/assets/images/branch_london_soho_1797657629448.jpg',
    monthly: buildMonthlySeries(246000, 0.014, 0.292, 0.268, 31200, 0.092, 22.1, 0.97, 3),
  },
  {
    id: 'br-tyo-03',
    code: 'FF-TYO-03',
    name: 'Shibuya Jinnan Pavilion',
    city: 'Tokyo',
    country: 'Japan',
    region: 'APAC',
    manager: 'Kenji Takahashi',
    managerEmail: 'k.takahashi@franchaflow.io',
    openedDate: '2023-02-08',
    format: 'Flagship',
    sqft: 3680,
    staffCount: 27,
    royaltyRate: 0.06,
    status: 'optimal',
    imageUrl: '/src/assets/images/branch_tokyo_shibuya_1797657628446.jpg',
    monthly: buildMonthlySeries(278000, 0.019, 0.274, 0.242, 33800, 0.088, 21.4, 0.95, 5),
  },
  {
    id: 'br-chi-04',
    code: 'FF-CHI-04',
    name: 'Chicago West Loop Bistro',
    city: 'Chicago',
    country: 'United States',
    region: 'North America',
    manager: 'Marcus Holloway',
    managerEmail: 'm.holloway@franchaflow.io',
    openedDate: '2023-06-15',
    format: 'Bistro',
    sqft: 4120,
    staffCount: 26,
    royaltyRate: 0.065,
    status: 'watchlist',
    imageUrl: '/src/assets/images/branch_chicago_loop_1797657629036.jpg',
    monthly: buildMonthlySeries(194000, 0.004, 0.318, 0.294, 28600, 0.112, 26.2, 1.04, 2),
  },
  {
    id: 'br-sfo-05',
    code: 'FF-SFO-05',
    name: 'Jackson Square Roastery',
    city: 'San Francisco',
    country: 'United States',
    region: 'North America',
    manager: 'Priya Subramanian',
    managerEmail: 'p.subramanian@franchaflow.io',
    openedDate: '2023-10-03',
    format: 'Urban Express',
    sqft: 2150,
    staffCount: 16,
    royaltyRate: 0.065,
    status: 'optimal',
    imageUrl: '/src/assets/images/branch_san_francisco_1797671870449.jpg',
    monthly: buildMonthlySeries(182000, 0.012, 0.289, 0.264, 26400, 0.094, 20.6, 0.98, 7),
  },
  {
    id: 'br-ber-06',
    code: 'FF-BER-06',
    name: 'Berlin Mitte Courtyard',
    city: 'Berlin',
    country: 'Germany',
    region: 'EMEA',
    manager: 'Lukas Schneider',
    managerEmail: 'l.schneider@franchaflow.io',
    openedDate: '2024-03-21',
    format: 'Boutique',
    sqft: 2680,
    staffCount: 19,
    royaltyRate: 0.06,
    status: 'review',
    imageUrl: '/src/assets/images/branch_berlin_mitte_1797671872140.jpg',
    monthly: buildMonthlySeries(138000, -0.006, 0.334, 0.312, 21400, 0.122, 19.3, 1.09, 4),
  },
  {
    id: 'br-sin-07',
    code: 'FF-SIN-07',
    name: 'Tanjong Pagar Exchange',
    city: 'Singapore',
    country: 'Singapore',
    region: 'APAC',
    manager: 'Mei-Ling Tan',
    managerEmail: 'm.tan@franchaflow.io',
    openedDate: '2024-07-11',
    format: 'Urban Express',
    sqft: 1920,
    staffCount: 15,
    royaltyRate: 0.06,
    status: 'optimal',
    imageUrl: '/src/assets/images/branch_singapore_cbd_1797671870608.jpg',
    monthly: buildMonthlySeries(169000, 0.022, 0.278, 0.238, 22900, 0.086, 18.9, 0.93, 6),
  },
  {
    id: 'br-par-08',
    code: 'FF-PAR-08',
    name: 'Le Marais Gallery Bar',
    city: 'Paris',
    country: 'France',
    region: 'EMEA',
    manager: 'Camille Laurent',
    managerEmail: 'c.laurent@franchaflow.io',
    openedDate: '2024-11-04',
    format: 'Boutique',
    sqft: 2450,
    staffCount: 18,
    royaltyRate: 0.065,
    status: 'watchlist',
    imageUrl: '/src/assets/images/branch_paris_marais_1797671872494.jpg',
    monthly: buildMonthlySeries(156000, 0.008, 0.309, 0.281, 24100, 0.104, 23.4, 1.03, 8),
  },
];

const initialInvoices: RoyaltyInvoice[] = initialBranches.map((branch, index) => {
  const latest = branch.monthly[branch.monthly.length - 1];
  const amountDue = Math.round(latest.revenue * branch.royaltyRate);
  let status: RoyaltyInvoice['status'] = 'Settled';
  let dueDate = '2026-12-10';
  let lastReminder: string | undefined;

  if (branch.id === 'br-ber-06') {
    status = 'Overdue';
    dueDate = '2026-11-28';
    lastReminder = '2026-12-12';
  } else if (branch.id === 'br-chi-04') {
    status = 'Overdue';
    dueDate = '2026-12-03';
    lastReminder = '2026-12-14';
  } else if (branch.id === 'br-par-08') {
    status = 'Pending';
    dueDate = '2026-12-22';
  } else if (branch.id === 'br-sfo-05') {
    status = 'Pending';
    dueDate = '2026-12-24';
  }

  return {
    id: `inv-dec-${index + 1}`,
    invoiceNumber: `RF-2026-12${String(index + 1).padStart(2, '0')}`,
    branchId: branch.id,
    branchName: branch.name,
    region: branch.region,
    period: 'Dec 2026',
    grossSales: latest.revenue,
    royaltyRate: branch.royaltyRate,
    amountDue,
    dueDate,
    status,
    lastReminder,
  };
});

const initialTransactions: Transaction[] = [
  { id: 'tx-9041', date: '2026-12-18', branchId: 'br-nyc-01', branchName: 'Manhattan Bryant Flagship', region: 'North America', type: 'Revenue', category: 'POS Settlement', counterparty: 'Stripe Terminal Batch', description: 'Daily card & mobile wallet batch settlement', amount: 18420, status: 'Settled', reference: 'ST-882491' },
  { id: 'tx-9040', date: '2026-12-18', branchId: 'br-tyo-03', branchName: 'Shibuya Jinnan Pavilion', region: 'APAC', type: 'Revenue', category: 'POS Settlement', counterparty: 'Adyen APAC Clearing', description: 'Flagship beverage & retail settlement', amount: 15980, status: 'Settled', reference: 'AD-401928' },
  { id: 'tx-9039', date: '2026-12-17', branchId: 'br-lon-02', branchName: 'Soho Wardour Atelier', region: 'EMEA', type: 'Revenue', category: 'Corporate Catering', counterparty: 'Kestrel Media Group', description: 'End-of-quarter executive breakfast program', amount: 9450, status: 'Settled', reference: 'INV-4490' },
  { id: 'tx-9038', date: '2026-12-17', branchId: 'br-nyc-01', branchName: 'Manhattan Bryant Flagship', region: 'North America', type: 'Royalty', category: 'Monthly Royalty', counterparty: 'Manhattan Holdings LLC', description: 'Dec 2026 franchise royalty remittance', amount: 26395, status: 'Settled', reference: 'RF-2026-1201' },
  { id: 'tx-9037', date: '2026-12-16', branchId: 'br-ber-06', branchName: 'Berlin Mitte Courtyard', region: 'EMEA', type: 'Royalty', category: 'Monthly Royalty', counterparty: 'Mitte Gastro GmbH', description: 'Dec 2026 franchise royalty invoice', amount: 9912, status: 'Overdue', reference: 'RF-2026-1206' },
  { id: 'tx-9036', date: '2026-12-16', branchId: 'br-chi-04', branchName: 'Chicago West Loop Bistro', region: 'North America', type: 'Inventory', category: 'Green Bean & Dairy', counterparty: 'Heartland Provisions', description: 'Bi-weekly specialty roast & oat milk restock', amount: -14820, status: 'Settled', reference: 'PO-7731' },
  { id: 'tx-9035', date: '2026-12-15', branchId: 'br-sin-07', branchName: 'Tanjong Pagar Exchange', region: 'APAC', type: 'Revenue', category: 'POS Settlement', counterparty: 'Stripe APAC Batch', description: 'Weekday rush terminal settlement', amount: 12640, status: 'Settled', reference: 'ST-881014' },
  { id: 'tx-9034', date: '2026-12-15', branchId: 'br-lon-02', branchName: 'Soho Wardour Atelier', region: 'EMEA', type: 'Royalty', category: 'Monthly Royalty', counterparty: 'Wardour Retail Ltd', description: 'Dec 2026 franchise royalty remittance', amount: 20460, status: 'Settled', reference: 'RF-2026-1202' },
  { id: 'tx-9033', date: '2026-12-15', branchId: 'br-nyc-01', branchName: 'Manhattan Bryant Flagship', region: 'North America', type: 'Payroll', category: 'Store Wages', counterparty: 'Rippling Payroll Run', description: 'Semi-monthly FOH & barista payroll', amount: -42950, status: 'Settled', reference: 'PR-2612-A' },
  { id: 'tx-9032', date: '2026-12-14', branchId: 'br-par-08', branchName: 'Le Marais Gallery Bar', region: 'EMEA', type: 'Expense', category: 'Lease & Utilities', counterparty: 'Foncière Marais SA', description: 'Commercial electricity & HVAC maintenance', amount: -6280, status: 'Pending', reference: 'UT-9921' },
  { id: 'tx-9031', date: '2026-12-14', branchId: 'br-chi-04', branchName: 'Chicago West Loop Bistro', region: 'North America', type: 'Royalty', category: 'Monthly Royalty', counterparty: 'West Loop Dining Partners', description: 'Dec 2026 franchise royalty invoice', amount: 15288, status: 'Overdue', reference: 'RF-2026-1204' },
  { id: 'tx-9030', date: '2026-12-13', branchId: 'br-sfo-05', branchName: 'Jackson Square Roastery', region: 'North America', type: 'Revenue', category: 'Subscription Club', counterparty: 'Stripe Billing Recurring', description: 'Whole-bean monthly recurring subscriptions', amount: 11290, status: 'Settled', reference: 'SUB-3304' },
  { id: 'tx-9029', date: '2026-12-13', branchId: 'br-tyo-03', branchName: 'Shibuya Jinnan Pavilion', region: 'APAC', type: 'Royalty', category: 'Monthly Royalty', counterparty: 'Shibuya Atelier KK', description: 'Dec 2026 franchise royalty remittance', amount: 22190, status: 'Settled', reference: 'RF-2026-1203' },
  { id: 'tx-9028', date: '2026-12-12', branchId: 'br-ber-06', branchName: 'Berlin Mitte Courtyard', region: 'EMEA', type: 'Payroll', category: 'Store Wages', counterparty: 'Personio Payroll EU', description: 'Bi-weekly floor team & kitchen payroll', amount: -23440, status: 'Settled', reference: 'PR-2612-B' },
  { id: 'tx-9027', date: '2026-12-12', branchId: 'br-sin-07', branchName: 'Tanjong Pagar Exchange', region: 'APAC', type: 'Inventory', category: 'Packaging & Cups', counterparty: 'Pacific EcoPack', description: 'Compostable glassware & sleeve order', amount: -4860, status: 'Settled', reference: 'PO-7708' },
  { id: 'tx-9026', date: '2026-12-11', branchId: 'br-nyc-01', branchName: 'Manhattan Bryant Flagship', region: 'North America', type: 'Expense', category: 'Equipment Service', counterparty: 'La Marzocco Service US', description: 'Preventive grouphead calibration & seals', amount: -3490, status: 'Settled', reference: 'SV-1182' },
  { id: 'tx-9025', date: '2026-12-11', branchId: 'br-lon-02', branchName: 'Soho Wardour Atelier', region: 'EMEA', type: 'Inventory', category: 'Bakery Ingredients', counterparty: 'Cotswold Millers Ltd', description: 'Heritage flour & cultured butter delivery', amount: -11240, status: 'Settled', reference: 'PO-7694' },
  { id: 'tx-9024', date: '2026-12-10', branchId: 'br-sfo-05', branchName: 'Jackson Square Roastery', region: 'North America', type: 'Royalty', category: 'Monthly Royalty', counterparty: 'Bayfront Roasters Inc', description: 'Dec 2026 franchise royalty invoice', amount: 15110, status: 'Pending', reference: 'RF-2026-1205' },
  { id: 'tx-9023', date: '2026-12-09', branchId: 'br-par-08', branchName: 'Le Marais Gallery Bar', region: 'EMEA', type: 'Revenue', category: 'POS Settlement', counterparty: 'Adyen EU Clearing', description: 'Weekend boutique & tasting bar sales', amount: 14780, status: 'Settled', reference: 'AD-401205' },
  { id: 'tx-9022', date: '2026-12-08', branchId: 'br-tyo-03', branchName: 'Shibuya Jinnan Pavilion', region: 'APAC', type: 'Payroll', category: 'Store Wages', counterparty: 'SmartHR Japan', description: 'Monthly specialist roaster & host payroll', amount: -36820, status: 'Settled', reference: 'PR-2612-C' },
  { id: 'tx-9021', date: '2026-12-07', branchId: 'br-chi-04', branchName: 'Chicago West Loop Bistro', region: 'North America', type: 'Expense', category: 'Lease & Rent', counterparty: 'Fulton Market Properties', description: 'December base lease & CAM charges', amount: -28600, status: 'Settled', reference: 'LS-2026-12' },
  { id: 'tx-9020', date: '2026-12-06', branchId: 'br-sin-07', branchName: 'Tanjong Pagar Exchange', region: 'APAC', type: 'Royalty', category: 'Monthly Royalty', counterparty: 'Exchange Hospitality SG', description: 'Dec 2026 franchise royalty remittance', amount: 13920, status: 'Settled', reference: 'RF-2026-1207' },
  { id: 'tx-9019', date: '2026-12-05', branchId: 'br-par-08', branchName: 'Le Marais Gallery Bar', region: 'EMEA', type: 'Royalty', category: 'Monthly Royalty', counterparty: 'Atelier Marais SAS', description: 'Dec 2026 franchise royalty invoice', amount: 12140, status: 'Pending', reference: 'RF-2026-1208' },
  { id: 'tx-9018', date: '2026-12-04', branchId: 'br-nyc-01', branchName: 'Manhattan Bryant Flagship', region: 'North America', type: 'Expense', category: 'Marketing Fund', counterparty: 'Mercer Creative Studio', description: 'Seasonal campaign photography & local print', amount: -8750, status: 'Settled', reference: 'MK-5120' },
  { id: 'tx-9017', date: '2026-12-03', branchId: 'br-lon-02', branchName: 'Soho Wardour Atelier', region: 'EMEA', type: 'Payroll', category: 'Store Wages', counterparty: 'Sage Payroll UK', description: 'Monthly atelier & baking team payroll', amount: -34910, status: 'Settled', reference: 'PR-2612-D' },
  { id: 'tx-9016', date: '2026-12-02', branchId: 'br-ber-06', branchName: 'Berlin Mitte Courtyard', region: 'EMEA', type: 'Expense', category: 'Equipment Repair', counterparty: 'Kälte Technik Berlin', description: 'Walk-in chiller compressor replacement', amount: -7430, status: 'Pending', reference: 'SV-1174' },
  { id: 'tx-9015', date: '2026-11-29', branchId: 'br-sfo-05', branchName: 'Jackson Square Roastery', region: 'North America', type: 'Inventory', category: 'Green Bean & Dairy', counterparty: 'Sierra Origins Import', description: 'Single-origin Ethiopian lot allocation', amount: -12640, status: 'Settled', reference: 'PO-7640' },
  { id: 'tx-9014', date: '2026-11-28', branchId: 'br-tyo-03', branchName: 'Shibuya Jinnan Pavilion', region: 'APAC', type: 'Revenue', category: 'Retail Merchandise', counterparty: 'Shopify POS Sync', description: 'Ceramicware & seasonal gift box sales', amount: 16240, status: 'Settled', reference: 'SH-9032' },
];

const initialInventory: InventoryItem[] = [
  { id: 'inv-101', sku: 'CB-ETH-12', name: 'Ethiopian Yirgacheffe Whole Bean', branchId: 'br-nyc-01', branchName: 'Manhattan Bryant Flagship', region: 'North America', category: 'Coffee & Beverage', supplier: 'Sierra Origins Import', unit: 'kg', onHand: 18, reorderPoint: 35, unitCost: 28, lastRestocked: '2026-12-04' },
  { id: 'inv-102', sku: 'PK-CUP-16', name: '16oz Compostable Hot Cups', branchId: 'br-chi-04', branchName: 'Chicago West Loop Bistro', region: 'North America', category: 'Packaging', supplier: 'Pacific EcoPack', unit: 'cases', onHand: 4, reorderPoint: 12, unitCost: 42, lastRestocked: '2026-11-28' },
  { id: 'inv-103', sku: 'DB-OAT-01', name: 'Barista Oat Milk (1L)', branchId: 'br-ber-06', branchName: 'Berlin Mitte Courtyard', region: 'EMEA', category: 'Dairy & Bakery', supplier: 'Nordic Grain Co.', unit: 'cases', onHand: 9, reorderPoint: 20, unitCost: 24, lastRestocked: '2026-12-06' },
  { id: 'inv-104', sku: 'EQ-GSK-08', name: 'Espresso Grouphead Gasket Kit', branchId: 'br-par-08', branchName: 'Le Marais Gallery Bar', region: 'EMEA', category: 'Equipment Parts', supplier: 'La Marzocco Service', unit: 'kits', onHand: 2, reorderPoint: 6, unitCost: 65, lastRestocked: '2026-10-19' },
  { id: 'inv-105', sku: 'CB-COL-04', name: 'Colombia Huila Espresso Blend', branchId: 'br-lon-02', branchName: 'Soho Wardour Atelier', region: 'EMEA', category: 'Coffee & Beverage', supplier: 'Cotswold Roasters', unit: 'kg', onHand: 84, reorderPoint: 40, unitCost: 23, lastRestocked: '2026-12-12' },
  { id: 'inv-106', sku: 'DB-FLR-05', name: 'Heritage Stoneground Flour', branchId: 'br-lon-02', branchName: 'Soho Wardour Atelier', region: 'EMEA', category: 'Dairy & Bakery', supplier: 'Cotswold Millers Ltd', unit: 'bags', onHand: 46, reorderPoint: 25, unitCost: 19, lastRestocked: '2026-12-11' },
  { id: 'inv-107', sku: 'RT-MUG-02', name: 'Matte Ceramic Pour-Over Carafe', branchId: 'br-tyo-03', branchName: 'Shibuya Jinnan Pavilion', region: 'APAC', category: 'Retail Goods', supplier: 'Kyoto Kiln Studio', unit: 'units', onHand: 62, reorderPoint: 20, unitCost: 18, lastRestocked: '2026-12-09' },
  { id: 'inv-108', sku: 'CB-MAT-09', name: 'Ceremonial Uji Matcha Powder', branchId: 'br-tyo-03', branchName: 'Shibuya Jinnan Pavilion', region: 'APAC', category: 'Coffee & Beverage', supplier: 'Uji Leaf Cooperative', unit: 'tins', onHand: 11, reorderPoint: 18, unitCost: 39, lastRestocked: '2026-12-01' },
  { id: 'inv-109', sku: 'PK-SLV-03', name: 'Embossed Cup Sleeves', branchId: 'br-sin-07', branchName: 'Tanjong Pagar Exchange', region: 'APAC', category: 'Packaging', supplier: 'Pacific EcoPack', unit: 'cases', onHand: 28, reorderPoint: 14, unitCost: 21, lastRestocked: '2026-12-12' },
  { id: 'inv-110', sku: 'CB-ESP-02', name: 'House Decaf Swiss Water', branchId: 'br-sfo-05', branchName: 'Jackson Square Roastery', region: 'North America', category: 'Coffee & Beverage', supplier: 'Sierra Origins Import', unit: 'kg', onHand: 31, reorderPoint: 18, unitCost: 26, lastRestocked: '2026-12-07' },
  { id: 'inv-111', sku: 'DB-BTR-07', name: 'Cultured Laminating Butter', branchId: 'br-nyc-01', branchName: 'Manhattan Bryant Flagship', region: 'North America', category: 'Dairy & Bakery', supplier: 'Vermont Creamery', unit: 'blocks', onHand: 52, reorderPoint: 28, unitCost: 16, lastRestocked: '2026-12-15' },
  { id: 'inv-112', sku: 'PK-BAG-05', name: 'Kraft Takeaway Carrier Bags', branchId: 'br-chi-04', branchName: 'Chicago West Loop Bistro', region: 'North America', category: 'Packaging', supplier: 'Heartland Provisions', unit: 'cases', onHand: 16, reorderPoint: 10, unitCost: 29, lastRestocked: '2026-12-10' },
];

const initialEmployees: Employee[] = [
  { id: 'emp-01', name: 'Hannah Lindqvist', email: 'h.lindqvist@franchaflow.io', role: 'General Manager', branchId: 'br-nyc-01', branchName: 'Manhattan Bryant Flagship', region: 'North America', shift: 'Morning', employmentType: 'Full-time', annualComp: 88000, startDate: '2022-04-12', status: 'Active' },
  { id: 'emp-02', name: 'Devon Mercer', email: 'd.mercer@franchaflow.io', role: 'Head Barista & Trainer', branchId: 'br-nyc-01', branchName: 'Manhattan Bryant Flagship', region: 'North America', shift: 'Morning', employmentType: 'Full-time', annualComp: 58000, startDate: '2022-11-01', status: 'Active' },
  { id: 'emp-03', name: 'Oliver Bramwell', email: 'o.bramwell@franchaflow.io', role: 'General Manager', branchId: 'br-lon-02', branchName: 'Soho Wardour Atelier', region: 'EMEA', shift: 'Flexible', employmentType: 'Full-time', annualComp: 79000, startDate: '2022-09-19', status: 'Active' },
  { id: 'emp-04', name: 'Freya Patel', email: 'f.patel@franchaflow.io', role: 'Lead Pastry Chef', branchId: 'br-lon-02', branchName: 'Soho Wardour Atelier', region: 'EMEA', shift: 'Morning', employmentType: 'Full-time', annualComp: 61000, startDate: '2023-03-04', status: 'Active' },
  { id: 'emp-05', name: 'Kenji Takahashi', email: 'k.takahashi@franchaflow.io', role: 'General Manager', branchId: 'br-tyo-03', branchName: 'Shibuya Jinnan Pavilion', region: 'APAC', shift: 'Flexible', employmentType: 'Full-time', annualComp: 82000, startDate: '2023-02-08', status: 'Active' },
  { id: 'emp-06', name: 'Aoi Watanabe', email: 'a.watanabe@franchaflow.io', role: 'Quality & Roasting Lead', branchId: 'br-tyo-03', branchName: 'Shibuya Jinnan Pavilion', region: 'APAC', shift: 'Mid', employmentType: 'Full-time', annualComp: 56000, startDate: '2023-07-15', status: 'Active' },
  { id: 'emp-07', name: 'Marcus Holloway', email: 'm.holloway@franchaflow.io', role: 'Regional Manager', branchId: 'br-chi-04', branchName: 'Chicago West Loop Bistro', region: 'North America', shift: 'Flexible', employmentType: 'Full-time', annualComp: 94000, startDate: '2023-06-15', status: 'Active' },
  { id: 'emp-08', name: 'Sofia Alvarez', email: 's.alvarez@franchaflow.io', role: 'Shift Supervisor', branchId: 'br-chi-04', branchName: 'Chicago West Loop Bistro', region: 'North America', shift: 'Evening', employmentType: 'Full-time', annualComp: 51000, startDate: '2024-01-22', status: 'On Leave' },
  { id: 'emp-09', name: 'Priya Subramanian', email: 'p.subramanian@franchaflow.io', role: 'General Manager', branchId: 'br-sfo-05', branchName: 'Jackson Square Roastery', region: 'North America', shift: 'Morning', employmentType: 'Full-time', annualComp: 84000, startDate: '2023-10-03', status: 'Active' },
  { id: 'emp-10', name: 'Lukas Schneider', email: 'l.schneider@franchaflow.io', role: 'General Manager', branchId: 'br-ber-06', branchName: 'Berlin Mitte Courtyard', region: 'EMEA', shift: 'Flexible', employmentType: 'Full-time', annualComp: 71000, startDate: '2024-03-21', status: 'Active' },
  { id: 'emp-11', name: 'Mei-Ling Tan', email: 'm.tan@franchaflow.io', role: 'General Manager', branchId: 'br-sin-07', branchName: 'Tanjong Pagar Exchange', region: 'APAC', shift: 'Morning', employmentType: 'Full-time', annualComp: 76000, startDate: '2024-07-11', status: 'Active' },
  { id: 'emp-12', name: 'Camille Laurent', email: 'c.laurent@franchaflow.io', role: 'General Manager', branchId: 'br-par-08', branchName: 'Le Marais Gallery Bar', region: 'EMEA', shift: 'Mid', employmentType: 'Full-time', annualComp: 74000, startDate: '2024-11-04', status: 'Active' },
  { id: 'emp-13', name: 'Noah Kim', email: 'n.kim@franchaflow.io', role: 'Retail Associate', branchId: 'br-sfo-05', branchName: 'Jackson Square Roastery', region: 'North America', shift: 'Evening', employmentType: 'Part-time', annualComp: 34000, startDate: '2026-11-18', status: 'Onboarding' },
  { id: 'emp-14', name: 'Jonas Weber', email: 'j.weber@franchaflow.io', role: 'Barista Specialist', branchId: 'br-ber-06', branchName: 'Berlin Mitte Courtyard', region: 'EMEA', shift: 'Morning', employmentType: 'Full-time', annualComp: 46000, startDate: '2026-12-02', status: 'Onboarding' },
];

const initialAgreements: FranchiseAgreement[] = [
  { id: 'agr-01', agreementNumber: 'FA-2022-001', branchId: 'br-nyc-01', branchName: 'Manhattan Bryant Flagship', franchiseeEntity: 'Manhattan Holdings LLC', region: 'North America', territory: 'Midtown West (5mi)', startDate: '2022-04-12', endDate: '2027-02-28', royaltyRate: 0.065, marketingFeeRate: 0.02, renewalFee: 35000, autoRenew: true, lastSignedBy: 'Elena Park' },
  { id: 'agr-02', agreementNumber: 'FA-2022-002', branchId: 'br-lon-02', branchName: 'Soho Wardour Atelier', franchiseeEntity: 'Wardour Retail Ltd', region: 'EMEA', territory: 'Central West End', startDate: '2022-09-19', endDate: '2027-03-15', royaltyRate: 0.065, marketingFeeRate: 0.02, renewalFee: 28000, autoRenew: false, lastSignedBy: 'Elena Park' },
  { id: 'agr-03', agreementNumber: 'FA-2023-003', branchId: 'br-tyo-03', branchName: 'Shibuya Jinnan Pavilion', franchiseeEntity: 'Shibuya Atelier KK', region: 'APAC', territory: 'Shibuya & Harajuku', startDate: '2023-02-08', endDate: '2028-02-08', royaltyRate: 0.06, marketingFeeRate: 0.015, renewalFee: 30000, autoRenew: true, lastSignedBy: 'Elena Park' },
  { id: 'agr-04', agreementNumber: 'FA-2023-004', branchId: 'br-chi-04', branchName: 'Chicago West Loop Bistro', franchiseeEntity: 'West Loop Dining Partners', region: 'North America', territory: 'West Loop / Fulton Market', startDate: '2023-06-15', endDate: '2027-01-31', royaltyRate: 0.065, marketingFeeRate: 0.02, renewalFee: 26000, autoRenew: false, lastSignedBy: 'Elena Park' },
  { id: 'agr-05', agreementNumber: 'FA-2023-005', branchId: 'br-sfo-05', branchName: 'Jackson Square Roastery', franchiseeEntity: 'Bayfront Roasters Inc', region: 'North America', territory: 'Financial District North', startDate: '2023-10-03', endDate: '2028-10-03', royaltyRate: 0.065, marketingFeeRate: 0.02, renewalFee: 25000, autoRenew: true, lastSignedBy: 'Elena Park' },
  { id: 'agr-06', agreementNumber: 'FA-2024-006', branchId: 'br-ber-06', branchName: 'Berlin Mitte Courtyard', franchiseeEntity: 'Mitte Gastro GmbH', region: 'EMEA', territory: 'Mitte Central', startDate: '2024-03-21', endDate: '2029-03-21', royaltyRate: 0.06, marketingFeeRate: 0.015, renewalFee: 22000, autoRenew: false, lastSignedBy: 'Elena Park' },
  { id: 'agr-07', agreementNumber: 'FA-2024-007', branchId: 'br-sin-07', branchName: 'Tanjong Pagar Exchange', franchiseeEntity: 'Exchange Hospitality SG', region: 'APAC', territory: 'CBD District 02', startDate: '2024-07-11', endDate: '2029-07-11', royaltyRate: 0.06, marketingFeeRate: 0.015, renewalFee: 24000, autoRenew: true, lastSignedBy: 'Elena Park' },
  { id: 'agr-08', agreementNumber: 'FA-2024-008', branchId: 'br-par-08', branchName: 'Le Marais Gallery Bar', franchiseeEntity: 'Atelier Marais SAS', region: 'EMEA', territory: '3e / 4e Arrondissement', startDate: '2024-11-04', endDate: '2029-11-04', royaltyRate: 0.065, marketingFeeRate: 0.02, renewalFee: 26000, autoRenew: false, lastSignedBy: 'Elena Park' },
];

export const INITIAL_STATE: AppState = {
  branches: initialBranches,
  transactions: initialTransactions,
  invoices: initialInvoices,
  inventory: initialInventory,
  employees: initialEmployees,
  agreements: initialAgreements,
  settings: {
    organizationName: 'FranchaFlow Hospitality Group',
    fiscalYearStart: 'January',
    currency: 'USD',
    defaultRoyaltyRate: 6.5,
    targetMarginPct: 19,
    watchlistMarginPct: 14,
    overdueThresholdDays: 15,
  },
};
