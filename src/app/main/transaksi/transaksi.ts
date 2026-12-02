import { Component, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FinanceService } from '../../core/services/finance.service';

@Component({
  selector: 'app-transaksi',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './transaksi.html'
})
export class TransaksiComponent {
  private readonly finance = inject(FinanceService);

  protected readonly transactions = this.finance.transactions;
  protected readonly isDarkMode = this.finance.isDarkMode;

  protected readonly activeFilter = signal<'ALL' | 'INCOME' | 'EXPENSE' | 'MUTASI'>('ALL');
  protected readonly searchQuery = signal('');
  protected readonly viewMode = signal<'cards' | 'table'>('cards');
  protected readonly isSavingsMode = signal(false);

  protected setViewMode(mode: 'cards' | 'table'): void {
    this.viewMode.set(mode);
  }

  protected toggleSavingsMode(): void {
    this.isSavingsMode.update(val => !val);
  }

  protected readonly filteredTransactions = computed(() => {
    const list = this.transactions();
    const filter = this.activeFilter();
    const query = this.searchQuery().trim().toLowerCase();

    return list.filter(tx => {
      const matchType = filter === 'ALL' || tx.type === filter;
      const matchQuery = !query ||
        tx.description.toLowerCase().includes(query) ||
        tx.category.toLowerCase().includes(query) ||
        tx.source.toLowerCase().includes(query) ||
        (tx.dest && tx.dest.toLowerCase().includes(query));

      return matchType && matchQuery;
    });
  });

  protected setFilter(type: 'ALL' | 'INCOME' | 'EXPENSE' | 'MUTASI'): void {
    this.activeFilter.set(type);
  }
}
