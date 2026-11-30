import { Component, signal, ViewChild, ElementRef, AfterViewInit, input, effect, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Chart } from 'chart.js/auto';

interface Account {
  id: string;
  name: string;
  type: 'BANK' | 'E-WALLET';
  role: 'SAVINGS_VAULT' | 'DAILY_OPERATIONAL' | 'BILL_SUBSCRIPTION';
  balance: number;
  description: string;
  status?: 'ACTIVE' | 'INACTIVE';
}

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
  selector: 'app-overview',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html'
})
export class OverviewComponent implements AfterViewInit {
  // Inputs as signals
  readonly accounts = input.required<Account[]>();
  readonly transactions = input.required<Transaction[]>();
  readonly monthlyIncome = input.required<number>();
  readonly monthlyExpense = input.required<number>();
  readonly monthlyMutation = input.required<number>();
  readonly savingsTarget = input.required<number>();
  readonly isDarkMode = input.required<boolean>();

  @Output() readonly viewAllTransactions = new EventEmitter<void>();

  @ViewChild('cashflowChart') private cashflowChartCanvas!: ElementRef<HTMLCanvasElement>;
  private chart?: Chart;

  // Local getters
  protected get totalWealth(): number {
    return this.accounts().reduce((sum, acc) => sum + acc.balance, 0);
  }

  protected get activeAccountsCount(): number {
    return this.accounts().filter(a => a.status !== 'INACTIVE').length;
  }

  // Getters Mandiri Bank & E-Wallet
  protected get bankAccounts(): Account[] {
    return this.accounts().filter(a => a.type === 'BANK');
  }

  protected get ewalletAccounts(): Account[] {
    return this.accounts().filter(a => a.type === 'E-WALLET');
  }

  protected get totalBankBalance(): number {
    return this.bankAccounts.reduce((sum, acc) => sum + acc.balance, 0);
  }

  protected get totalEWalletBalance(): number {
    return this.ewalletAccounts.reduce((sum, acc) => sum + acc.balance, 0);
  }

  protected get bankCount(): number {
    return this.bankAccounts.length;
  }

  protected get activeBankCount(): number {
    return this.bankAccounts.filter(a => a.status !== 'INACTIVE').length;
  }

  protected get ewalletCount(): number {
    return this.ewalletAccounts.length;
  }

  protected get activeEWalletCount(): number {
    return this.ewalletAccounts.filter(a => a.status !== 'INACTIVE').length;
  }

  protected get bankNamesList(): string {
    return this.bankAccounts.map(a => a.name).join(', ');
  }

  protected get ewalletNamesList(): string {
    return this.ewalletAccounts.map(a => a.name).join(', ');
  }

  protected get totalSavings(): number {
    return this.accounts()
      .filter(acc => acc.role === 'SAVINGS_VAULT')
      .reduce((sum, acc) => sum + acc.balance, 0);
  }

  protected get savingsPercentage(): number {
    return Math.min(Math.round((this.totalSavings / this.savingsTarget()) * 100), 100);
  }

  constructor() {
    // Recreate the chart automatically when theme changes
    effect(() => {
      const _ = this.isDarkMode();
      if (this.cashflowChartCanvas) {
        this.initChart();
      }
    });
  }

  ngAfterViewInit(): void {
    this.initChart();
  }

  private initChart(): void {
    if (!this.cashflowChartCanvas) return;
    const ctx = this.cashflowChartCanvas.nativeElement.getContext('2d');
    if (!ctx) return;

    if (this.chart) {
      this.chart.destroy();
    }

    const isDark = this.isDarkMode();
    const labelColor = isDark ? '#94a3b8' : '#64748b';
    const gridColor = isDark ? 'rgba(51, 65, 85, 0.4)' : 'rgba(226, 232, 240, 0.8)';

    this.chart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['Mei', 'Jun', 'Jul', 'Agu'],
        datasets: [
          {
            label: 'Pemasukan (Income)',
            data: [4200000, 5800000, 4900000, 6200000],
            backgroundColor: isDark ? 'rgba(16, 185, 129, 0.85)' : 'rgba(5, 150, 105, 0.9)',
            borderRadius: 8,
            barPercentage: 0.6,
            categoryPercentage: 0.6
          },
          {
            label: 'Pengeluaran (Expense)',
            data: [2800000, 3100000, 2400000, 3500000],
            backgroundColor: isDark ? 'rgba(244, 63, 94, 0.85)' : 'rgba(225, 29, 72, 0.9)',
            borderRadius: 8,
            barPercentage: 0.6,
            categoryPercentage: 0.6
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
            align: 'end',
            labels: {
              color: labelColor,
              boxWidth: 10,
              boxHeight: 10,
              usePointStyle: true,
              pointStyle: 'circle',
              font: {
                family: 'Plus Jakarta Sans',
                size: 11,
                weight: 'bold'
              }
            }
          },
          tooltip: {
            backgroundColor: isDark ? '#0f172a' : '#ffffff',
            titleColor: isDark ? '#f8fafc' : '#0f172a',
            bodyColor: isDark ? '#cbd5e1' : '#334155',
            borderColor: isDark ? '#334155' : '#e2e8f0',
            borderWidth: 1,
            padding: 10,
            cornerRadius: 10,
            titleFont: { family: 'Plus Jakarta Sans', size: 12, weight: 'bold' },
            bodyFont: { family: 'Plus Jakarta Sans', size: 11 },
            callbacks: {
              label: (item) => {
                const val = item.raw as number;
                return ` ${item.dataset.label?.split(' ')[0]}: Rp ${val.toLocaleString('id-ID')}`;
              }
            }
          }
        },
        scales: {
          x: {
            grid: {
              display: false
            },
            ticks: {
              color: labelColor,
              font: { family: 'Plus Jakarta Sans', size: 11, weight: 'bold' }
            }
          },
          y: {
            border: { display: false },
            grid: {
              color: gridColor
            },
            ticks: {
              color: labelColor,
              font: { family: 'Plus Jakarta Sans', size: 10 },
              callback: (value) => {
                const val = Number(value);
                return `${(val / 1000000).toFixed(0)} jt`;
              }
            }
          }
        }
      }
    });
  }
}
