export type UserRole = 'admin' | 'super_admin';

export type StockStatus = 'Aman' | 'Menipis' | 'Kritis';

export type TransactionType = 'inbound' | 'outbound' | 'transfer' | 'opname';

export type TransactionStatus = 'approved' | 'pending' | 'rejected';

export type AppTab = 'analytics' | 'inventory' | 'transactions' | 'admin';

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  pin: string;
  role: UserRole;
  active: boolean;
  department: string;
  createdAt: string;
}

export interface Warehouse {
  id: string;
  code: string;
  name: string;
  city: string;
  alias: string;
  capacityUnits: number;
  manager: string;
}

export interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  category: string;
  unit: string;
  warehouse: string;
  rack: string;
  stock: number;
  minStock: number;
  unitPrice: number;
  monthlyOutbound: number;
  daysIdle: number;
  updatedAt: string;
}

export interface StockTransaction {
  id: string;
  code: string;
  type: TransactionType;
  itemId: string;
  sku: string;
  itemName: string;
  quantity: number;
  systemStockBefore?: number;
  countedStock?: number;
  unit: string;
  warehouse: string;
  targetWarehouse?: string;
  note: string;
  status: TransactionStatus;
  createdBy: string;
  createdByEmail: string;
  createdByRole: UserRole;
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorName: string;
  actorEmail: string;
  actorRole: UserRole;
  action: string;
  target: string;
  details: string;
}

export interface PromptDraft {
  type: TransactionType;
  itemId: string;
  itemName: string;
  sku: string;
  quantity: number;
  unit: string;
  warehouse: string;
  targetWarehouse?: string;
  note: string;
  confidenceNote: string;
  rawPrompt: string;
}

export interface ReportHeaderConfig {
  companyName: string;
  divisionName: string;
  address: string;
  contactInfo: string;
  reportTitle: string;
  documentNumber: string;
  citySign: string;
  accentColor: '#2563EB' | '#0F172A' | '#1E40AF';
  showSignatureBlock: boolean;
}

export interface LvaraStore {
  users: UserAccount[];
  warehouses: Warehouse[];
  items: InventoryItem[];
  transactions: StockTransaction[];
  auditLogs: AuditLogEntry[];
  currentUserId: string | null;
  reportHeader?: ReportHeaderConfig;
}
