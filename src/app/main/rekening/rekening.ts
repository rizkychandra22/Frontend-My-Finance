import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ACCOUNT_BUCKET_THEMES,
  AccountRole,
  getAccountRoleBadgeClass
} from '../../core/models/finance.models';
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

  protected getRoleBadgeLabel(role: AccountRole): string {
    return ACCOUNT_BUCKET_THEMES[role].label;
  }

  protected getAccountAvatarClass(role: AccountRole): string {
    return ACCOUNT_BUCKET_THEMES[role].avatarClass;
  }

  protected getAccountGlowClass(role: AccountRole): string {
    return ACCOUNT_BUCKET_THEMES[role].glowClass;
  }

  protected getAccountBadgeClass(role: AccountRole): string {
    return getAccountRoleBadgeClass(role, this.isDarkMode());
  }
}
