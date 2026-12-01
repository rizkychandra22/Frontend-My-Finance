import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Account } from '../../core/models/finance.models';
import { FinanceService } from '../../core/services/finance.service';

@Component({
  selector: 'app-rekening',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './rekening.html'
})
export class RekeningComponent {
  private readonly finance = inject(FinanceService);

  protected readonly accounts = this.finance.accounts;
  protected readonly isDarkMode = this.finance.isDarkMode;

  protected readonly viewMode = signal<'grid' | 'table'>('grid');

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
    const isDark = this.isDarkMode();
    if (variant === 0) {
      return isDark
        ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20'
        : 'bg-cyan-500/10 text-cyan-500 border-cyan-500/20';
    }
    if (variant === 1) {
      return isDark
        ? 'bg-blue-500/10 text-blue-400 border-blue-500/20'
        : 'bg-blue-500/10 text-blue-500 border-blue-500/20';
    }
    return isDark
      ? 'bg-purple-500/10 text-purple-400 border-purple-500/20'
      : 'bg-purple-500/10 text-purple-500 border-purple-500/20';
  }
}
