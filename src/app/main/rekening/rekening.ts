import { Component, input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Account {
  id: string;
  name: string;
  type: 'BANK' | 'E_WALLET';
  role: 'SAVINGS_VAULT' | 'DAILY_OPERATIONAL' | 'BILL_SUBSCRIPTION';
  balance: number;
  description: string;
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
    return this.accounts().filter(a => a.type === 'E_WALLET').length;
  }

  protected setViewMode(mode: 'grid' | 'table'): void {
    this.viewMode.set(mode);
  }
}
