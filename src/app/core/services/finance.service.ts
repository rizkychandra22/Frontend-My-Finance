import { Injectable, signal } from '@angular/core';
import { Account, AppRoute, Transaction, normalizeAppRoute, normalizeSavedRoute } from '../models/finance.models';

@Injectable({
  providedIn: 'root'
})
export class FinanceService {
  readonly isDarkMode = signal<boolean>(localStorage.getItem('theme') === 'dark');
  readonly savedUrl = signal<string>(
    normalizeSavedRoute(localStorage.getItem('currentRoute') || localStorage.getItem('activeTab'))
  );
  readonly currentRoute = signal<AppRoute>(
    normalizeAppRoute(this.savedUrl())
  );

  readonly prefSavingsTarget = signal<boolean>(localStorage.getItem('pref_savings_target') !== 'false');
  readonly prefActiveAccountsOnly = signal<boolean>(localStorage.getItem('pref_active_accounts') !== 'false');
  readonly prefCashflowAlerts = signal<boolean>(localStorage.getItem('pref_cashflow_alerts') !== 'false');

  readonly savingsTarget = 30000000;
  readonly monthlyIncome = 6200000;
  readonly monthlyExpense = 3500000;
  readonly monthlyMutation = 1000000;

  readonly accounts = signal<Account[]>([
    {
      id: '1',
      name: 'Seabank',
      type: 'BANK',
      role: 'SAVINGS_VAULT',
      balance: 18500000,
      description: 'Dedicated Rekening Khusus Tabungan (Vault)',
      status: 'ACTIVE'
    },
    {
      id: '2',
      name: 'BCA',
      type: 'BANK',
      role: 'DAILY_OPERATIONAL',
      balance: 5420000,
      description: 'Rekening Operasional Harian, QRIS, & Tarik Tunai',
      status: 'ACTIVE'
    },
    {
      id: '3',
      name: 'Bank Jago',
      type: 'BANK',
      role: 'BILL_SUBSCRIPTION',
      balance: 1280000,
      description: 'Rekening khusus pembayaran otomatis tagihan rutin',
      status: 'ACTIVE'
    },
    {
      id: '4',
      name: 'Gopay',
      type: 'E-WALLET',
      role: 'DAILY_OPERATIONAL',
      balance: 350000,
      description: 'Dompet digital untuk operasional/jajan harian',
      status: 'ACTIVE'
    },
    {
      id: '5',
      name: 'DANA',
      type: 'E-WALLET',
      role: 'DAILY_OPERATIONAL',
      balance: 300000,
      description: 'Dompet digital transaksi harian & QRIS',
      status: 'ACTIVE'
    }
  ]);

  readonly transactions = signal<Transaction[]>([
    {
      id: 'tx-01',
      type: 'INCOME',
      source: 'Work Salary (Freelance)',
      dest: 'BCA',
      amount: 1500000,
      category: 'FREELANCE',
      description: 'Pelunasan Project Web Dev Company Profile',
      date: 'Hari ini, 10:00'
    },
    {
      id: 'tx-02',
      type: 'EXPENSE',
      source: 'Bank Jago',
      amount: 300000,
      category: 'SUBSCRIPTION',
      description: 'Auto-Debit Tagihan Gemini AI Pro & Internet',
      date: 'Kemarin, 08:30'
    },
    {
      id: 'tx-03',
      type: 'MUTASI',
      source: 'BCA',
      dest: 'Seabank',
      amount: 1000000,
      category: 'MUTASI',
      description: 'Alokasi bulanan tabungan vault',
      date: '26 Agu 2026'
    },
    {
      id: 'tx-04',
      type: 'EXPENSE',
      source: 'Gopay',
      amount: 75000,
      category: 'ENTERTAINMENT',
      description: 'Jajan sore & kopi nongkrong',
      date: '25 Agu 2026'
    },
    {
      id: 'tx-05',
      type: 'INCOME',
      source: 'Cloud Hosting',
      dest: 'BCA',
      amount: 450000,
      category: 'BUSINESS',
      description: 'Langganan server cloud deploy web klien',
      date: '24 Agu 2026'
    }
  ]);

  toggleTheme(): void {
    this.isDarkMode.update(val => {
      const next = !val;
      localStorage.setItem('theme', next ? 'dark' : 'light');
      return next;
    });
  }

  setCurrentRoute(route: AppRoute): void {
    this.currentRoute.set(route);
    this.savedUrl.set(route);
    localStorage.setItem('currentRoute', route);
  }

  setCurrentUrl(path: string): void {
    const normalized = normalizeSavedRoute(path);
    this.savedUrl.set(normalized);
    this.currentRoute.set(normalizeAppRoute(normalized));
    localStorage.setItem('currentRoute', normalized);
  }

  resetRoute(): void {
    this.currentRoute.set('dashboard');
    this.savedUrl.set('dashboard');
    localStorage.removeItem('currentRoute');
    localStorage.removeItem('activeTab');
  }

  togglePref(key: 'savings' | 'accounts' | 'alerts'): void {
    if (key === 'savings') {
      this.prefSavingsTarget.update(v => {
        const next = !v;
        localStorage.setItem('pref_savings_target', String(next));
        return next;
      });
    } else if (key === 'accounts') {
      this.prefActiveAccountsOnly.update(v => {
        const next = !v;
        localStorage.setItem('pref_active_accounts', String(next));
        return next;
      });
    } else if (key === 'alerts') {
      this.prefCashflowAlerts.update(v => {
        const next = !v;
        localStorage.setItem('pref_cashflow_alerts', String(next));
        return next;
      });
    }
  }
}
