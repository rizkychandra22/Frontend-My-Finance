export type AccountType = 'BANK' | 'E-WALLET';

export type AccountRole = 'SAVINGS_VAULT' | 'DAILY_OPERATIONAL' | 'BILL_SUBSCRIPTION';

export interface AccountBucketTheme {
  label: string;
  order: number;
  avatarClass: string;
  glowClass: string;
  badgeDarkClass: string;
  badgeLightClass: string;
}

export const ACCOUNT_BUCKET_THEMES: Record<AccountRole, AccountBucketTheme> = {
  DAILY_OPERATIONAL: {
    label: 'Daily Pocket',
    order: 0,
    avatarClass: 'bg-gradient-to-tr from-blue-600 to-indigo-500 text-white shadow-md shadow-blue-500/20',
    glowClass: 'bg-blue-600',
    badgeDarkClass: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    badgeLightClass: 'bg-blue-500/10 text-blue-500 border-blue-500/20'
  },
  BILL_SUBSCRIPTION: {
    label: 'Subscription',
    order: 1,
    avatarClass: 'bg-gradient-to-tr from-purple-600 to-pink-500 text-white shadow-md shadow-purple-500/20',
    glowClass: 'bg-purple-600',
    badgeDarkClass: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
    badgeLightClass: 'bg-purple-500/10 text-purple-500 border-purple-500/20'
  },
  SAVINGS_VAULT: {
    label: 'Savings Vault',
    order: 2,
    avatarClass: 'bg-gradient-to-tr from-cyan-600 to-blue-500 text-white shadow-md shadow-cyan-500/20',
    glowClass: 'bg-cyan-600',
    badgeDarkClass: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
    badgeLightClass: 'bg-cyan-500/10 text-cyan-500 border-cyan-500/20'
  }
};

export function getAccountRoleBadgeClass(role: AccountRole, isDark: boolean): string {
  const theme = ACCOUNT_BUCKET_THEMES[role];
  return isDark ? theme.badgeDarkClass : theme.badgeLightClass;
}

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

export const ANALITIK_DETAIL_ROUTES: readonly string[] = [
  'analitik/bank',
  'analitik/e-wallet'
];

export function normalizeAppRoute(route: string | null | undefined): AppRoute {
  const topSegment = route?.replace(/^\//, '').split('/')[0];
  if (topSegment && (APP_ROUTES as readonly string[]).includes(topSegment)) {
    return topSegment as AppRoute;
  }
  return 'dashboard';
}

export function normalizeSavedRoute(path: string | null | undefined): string {
  const cleaned = path?.replace(/^\//, '').toLowerCase();
  if (!cleaned) return 'dashboard';
  if ((APP_ROUTES as readonly string[]).includes(cleaned)) {
    return cleaned;
  }
  if (ANALITIK_DETAIL_ROUTES.includes(cleaned)) {
    return cleaned;
  }
  return normalizeAppRoute(cleaned);
}
