import { Component, input, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface Transaction {
  id: string;
  type: 'INCOME' | 'EXPENSE' | 'MUTASI';
  source: string;
  dest?: string;
  amount: number;
  category: string;
  description: string;
  date: string;
}

@Component({
  selector: 'app-transaksi',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './transaksi.html'
})
export class TransaksiComponent {
  readonly transactions = input.required<Transaction[]>();
  readonly isDarkMode = input.required<boolean>();

  protected readonly activeFilter = signal<'ALL' | 'INCOME' | 'EXPENSE' | 'MUTASI'>('ALL');
  protected readonly searchQuery = signal('');
  protected readonly viewMode = signal<'cards' | 'table'>('cards');

  protected setViewMode(mode: 'cards' | 'table'): void {
    this.viewMode.set(mode);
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
