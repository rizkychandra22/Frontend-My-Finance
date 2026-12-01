export type AccountType = 'BANK' | 'E-WALLET';

export type AccountRole = 'SAVINGS_VAULT' | 'DAILY_OPERATIONAL' | 'BILL_SUBSCRIPTION';

export type AccountStatus = 'ACTIVE' | 'INACTIVE';

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  role: AccountRole;
  balance: number;
  description: string;
  status?: AccountStatus;
}

export type TransactionType = 'INCOME' | 'EXPENSE' | 'MUTASI';

export interface Transaction {
  id: string;
  type: TransactionType;
  source: string;
  dest?: string;
  amount: number;
  category: string;
  description: string;
  date: string;
}

export type AppTab = 'dashboard' | 'rekening' | 'transaksi' | 'analitik' | 'profile';

export const APP_TABS: readonly AppTab[] = [
  'dashboard',
  'rekening',
  'transaksi',
  'analitik',
  'profile'
];

export function normalizeAppTab(tab: string | null | undefined): AppTab {
  if (tab && (APP_TABS as readonly string[]).includes(tab)) {
    return tab as AppTab;
  }
  return 'dashboard';
}
