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

export type AppRoute = 'dashboard' | 'rekening' | 'transaksi' | 'analitik' | 'profile';

export const APP_ROUTES: readonly AppRoute[] = [
  'dashboard',
  'rekening',
  'transaksi',
  'analitik',
  'profile'
];

export const ROUTE_LABELS: Record<AppRoute, string> = {
  dashboard: 'Dashboard',
  rekening: 'Rekening',
  transaksi: 'Transaksi',
  analitik: 'Analitik',
  profile: 'Profil'
};

export function normalizeAppRoute(route: string | null | undefined): AppRoute {
  if (route && (APP_ROUTES as readonly string[]).includes(route)) {
    return route as AppRoute;
  }
  return 'dashboard';
}
