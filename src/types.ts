export type TransactionType = 'Income' | 'Expense';

export interface Tabung {
  id: string;
  name: string;
  currentBalance: number;
  initialAllocation: number;
  color?: string;
  icon?: string;
  createdAt: string;
}

export interface Transaction {
  id?: string;
  timestamp: string;
  date: string;
  type: TransactionType;
  category: string;
  amount: number;
  note: string;
  tabungId?: string;
  tabungName?: string;
}

export interface CategorySettings {
  income: string[];
  expense: string[];
}

export interface SheetDataResponse {
  status: 'success' | 'error';
  message?: string;
  categories: CategorySettings;
  records: Transaction[];
}

export interface AddTransactionPayload {
  date: string;
  type: TransactionType;
  category: string;
  amount: number;
  note: string;
  tabungId?: string;
  tabungName?: string;
}

export type ConnectionStatus = 'connected' | 'demo' | 'connecting' | 'error' | 'unconfigured';
