import { Component, inject, signal, computed, NgZone, ViewChildren, QueryList, ElementRef, AfterViewInit, OnDestroy, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Chart } from 'chart.js/auto';
import {
  ACCOUNT_BUCKET_THEMES,
  Account,
  AccountRole,
  AccountType,
  getAccountRoleBadgeClass
} from '../../core/models/finance.models';
import { FinanceService } from '../../core/services/finance.service';
import { buildDoughnutChartOptions, buildRecentMonthOptions } from './analitik-chart.helpers';

export interface AccountCashflowDetail {
  account: Account;
  income: number;
  expense: number;
  incomePercent: string;
  expensePercent: string;
}

@Component({
  selector: 'app-analitik-detail',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './analitik-detail.html'
})
export class AnalitikDetailComponent implements AfterViewInit, OnDestroy {
  private readonly ngZone = inject(NgZone);
  private readonly finance = inject(FinanceService);
  private readonly route = inject(ActivatedRoute);

  protected readonly isDarkMode = this.finance.isDarkMode;
  protected readonly accounts = this.finance.accounts;
  protected readonly transactions = this.finance.transactions;
  protected readonly monthOptions = buildRecentMonthOptions();
  protected readonly selectedAssetGroup = signal<AccountType>(
    this.parseGroupParam(this.route.snapshot.paramMap.get('group'))
  );

  // Mock ringkasan pemasukan & pengeluaran bulanan per rekening (total sinkron: Income 6.2jt, Expense 3.5jt)
  private readonly monthlyAccountSummary: Record<string, { income: number; expense: number }> = {
    Seabank: { income: 1000000, expense: 300000 },
    BCA: { income: 3950000, expense: 2000000 },
    'Bank Jago': { income: 600000, expense: 600000 },
    Gopay: { income: 350000, expense: 350000 },
    DANA: { income: 300000, expense: 250000 }
  };

  protected readonly selectedAccountDetails = computed<AccountCashflowDetail[]>(() => {
    const group = this.selectedAssetGroup();
    const groupAccounts = this.accounts()
      .filter(acc => acc.type === group)
      .sort((a, b) => {
        const roleDiff = ACCOUNT_BUCKET_THEMES[a.role].order - ACCOUNT_BUCKET_THEMES[b.role].order;
        return roleDiff !== 0 ? roleDiff : b.balance - a.balance;
      });
    const txList = this.transactions();

    return groupAccounts.map(account => {
      const preset = this.monthlyAccountSummary[account.name];
      const income = preset
        ? preset.income
        : txList
            .filter(tx => tx.type === 'INCOME' && tx.dest === account.name)
            .reduce((sum, tx) => sum + tx.amount, 0);
      const expense = preset
        ? preset.expense
        : txList
            .filter(tx => tx.type === 'EXPENSE' && tx.source === account.name)
            .reduce((sum, tx) => sum + tx.amount, 0);

      const totalFlow = income + expense;
      const rawIncomePercent = totalFlow > 0 ? (income / totalFlow) * 100 : 0;
      const incomePercent = rawIncomePercent.toFixed(1);
      const expensePercent = totalFlow > 0 ? Math.max(0, 100 - Number(incomePercent)).toFixed(1) : '0.0';

      return {
        account,
        income,
        expense,
        incomePercent,
        expensePercent
      };
    });
  });

  @ViewChildren('accountChart') private accountCanvases!: QueryList<ElementRef<HTMLCanvasElement>>;

  private accountCharts: Chart<'doughnut'>[] = [];
  private isViewReady = false;
  private hasAnimatedCharts = false;
  private lastRenderedDark?: boolean;
  private initTimerId?: ReturnType<typeof setTimeout>;
  private fillTimerId?: ReturnType<typeof setTimeout>;

  constructor() {
    effect(() => {
      const isDark = this.isDarkMode();
      if (this.isViewReady && this.lastRenderedDark !== isDark) {
        this.ngZone.runOutsideAngular(() => {
          this.renderAccountDetailCharts(this.hasAnimatedCharts);
        });
      }
    });

    this.route.paramMap
      .pipe(takeUntilDestroyed())
      .subscribe(params => {
        const nextGroup = this.parseGroupParam(params.get('group'));
        if (nextGroup === this.selectedAssetGroup()) return;

        this.selectedAssetGroup.set(nextGroup);
        if (!this.isViewReady) return;

        this.clearTimers();
        this.destroyAccountDetailCharts();
        this.initTimerId = setTimeout(() => {
          this.initTimerId = undefined;
          this.mountAccountDetailCharts();
        }, 0);
      });
  }

  ngAfterViewInit(): void {
    this.isViewReady = true;
    this.mountAccountDetailCharts();
  }

  ngOnDestroy(): void {
    this.clearTimers();
    this.destroyAccountDetailCharts();
  }

  protected getRoleBadgeLabel(role: AccountRole): string {
    return ACCOUNT_BUCKET_THEMES[role].label;
  }

  protected getAccountGlowClass(role: AccountRole): string {
    return ACCOUNT_BUCKET_THEMES[role].glowClass;
  }

  protected getRoleBadgeClass(role: AccountRole): string {
    return getAccountRoleBadgeClass(role, this.isDarkMode());
  }

  private parseGroupParam(raw: string | null): AccountType {
    return raw?.toLowerCase() === 'e-wallet' ? 'E-WALLET' : 'BANK';
  }

  private clearTimers(): void {
    if (this.initTimerId !== undefined) {
      clearTimeout(this.initTimerId);
      this.initTimerId = undefined;
    }
    if (this.fillTimerId !== undefined) {
      clearTimeout(this.fillTimerId);
      this.fillTimerId = undefined;
    }
  }

  private destroyAccountDetailCharts(): void {
    this.accountCharts.forEach(chart => chart.destroy());
    this.accountCharts = [];
  }

  private mountAccountDetailCharts(): void {
    this.hasAnimatedCharts = false;
    this.ngZone.runOutsideAngular(() => {
      this.renderAccountDetailCharts(false);
      this.fillTimerId = setTimeout(() => {
        this.fillTimerId = undefined;
        const details = this.selectedAccountDetails();
        this.accountCharts.forEach((chart, idx) => {
          const item = details[idx];
          if (!item) return;
          chart.options.animation = {
            animateRotate: true,
            animateScale: false,
            duration: 750,
            easing: 'easeInOutCubic'
          };
          chart.data.datasets[0].data = [item.income, item.expense];
          chart.update();
        });
        this.hasAnimatedCharts = true;
      }, 180);
    });
  }

  private renderAccountDetailCharts(showFinalImmediately: boolean): void {
    const isDark = this.isDarkMode();
    this.lastRenderedDark = isDark;
    const labelColor = isDark ? '#94a3b8' : '#64748b';
    const dpr = Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, 2);
    const details = this.selectedAccountDetails();
    const canvases = this.accountCanvases?.toArray() ?? [];

    this.destroyAccountDetailCharts();

    canvases.forEach((canvasRef, index) => {
      const item = details[index];
      const ctx = canvasRef.nativeElement.getContext('2d');
      if (!item || !ctx) return;

      const data = showFinalImmediately ? [item.income, item.expense] : [0, 0];

      const chart = new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels: ['Pemasukan', 'Pengeluaran'],
          datasets: [{
            data,
            backgroundColor: [
              isDark ? 'rgba(16, 185, 129, 0.85)' : 'rgba(5, 150, 105, 0.9)', // Pemasukan (Emerald)
              isDark ? 'rgba(244, 63, 94, 0.85)' : 'rgba(225, 29, 72, 0.9)'   // Pengeluaran (Rose)
            ],
            borderWidth: 2,
            borderColor: isDark ? '#0f172a' : '#ffffff',
            hoverOffset: 0
          }]
        },
        options: buildDoughnutChartOptions(isDark, labelColor, dpr)
      });

      this.accountCharts.push(chart);
    });
  }
}
