import { Component, input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Account {
  id: string;
  name: string;
  type: 'BANK' | 'E-WALLET';
  role: 'SAVINGS_VAULT' | 'DAILY_OPERATIONAL' | 'BILL_SUBSCRIPTION';
  balance: number;
  description: string;
  status?: 'ACTIVE' | 'INACTIVE';
}

@Component({
  selector: 'app-rekening',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './rekening.html'
})
export class RekeningComponent {
  readonly accounts = input.required<Account[]>();
  readonly isDarkMode = input.required<boolean>();

  protected readonly viewMode = signal<'grid' | 'table'>('grid');

  protected get totalBalance(): number {
    return this.accounts().reduce((sum, acc) => sum + acc.balance, 0);
  }

  protected get bankCount(): number {
    return this.accounts().filter(a => a.type === 'BANK').length;
  }

  protected get ewalletCount(): number {
    return this.accounts().filter(a => a.type === 'E-WALLET').length;
  }

  protected setViewMode(mode: 'grid' | 'table'): void {
    this.viewMode.set(mode);
  }

  // Label Peran Alokasi Murni 3-Bucket Strategy
  protected getRoleBadgeLabel(role: Account['role']): string {
    if (role === 'SAVINGS_VAULT') return 'Savings Vault';
    if (role === 'DAILY_OPERATIONAL') return 'Daily Pocket';
    return 'Subscription';
  }

  // Murni 3 Varian Warna Konsisten (Rotasi 1: Cyan, 2: Blue, 3: Purple)
  protected getAccountAvatarClass(index: number): string {
    const variant = index % 3;
    if (variant === 0) {
      return 'bg-gradient-to-tr from-cyan-600 to-blue-500 text-white shadow-md shadow-cyan-500/20';
    }
    if (variant === 1) {
      return 'bg-gradient-to-tr from-blue-600 to-indigo-500 text-white shadow-md shadow-blue-500/20';
    }
    return 'bg-gradient-to-tr from-purple-600 to-pink-500 text-white shadow-md shadow-purple-500/20';
  }

  protected getAccountGlowClass(index: number): string {
    const variant = index % 3;
    if (variant === 0) return 'bg-cyan-600';
    if (variant === 1) return 'bg-blue-600';
    return 'bg-purple-600';
  }

  protected getAccountBadgeClass(index: number): string {
    const variant = index % 3;
    if (variant === 0) {
      return 'bg-cyan-500/10 text-cyan-500 dark:text-cyan-400 border-cyan-500/20';
    }
    if (variant === 1) {
      return 'bg-blue-500/10 text-blue-500 dark:text-blue-400 border-blue-500/20';
    }
    return 'bg-purple-500/10 text-purple-500 dark:text-purple-400 border-purple-500/20';
  }
}
