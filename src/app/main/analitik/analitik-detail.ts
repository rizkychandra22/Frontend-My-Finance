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
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  buildDoughnutChartOptions,
  buildHorizontalBarOptions,
  buildRecentMonthOptions,
  getCashflowBarColor
} from './analitik-chart.helpers';

export type AccountChartSlide = 'summary' | 'income' | 'expense';

export interface AccountCashflowDetail {
  account: Account;
  income: number;
  expense: number;
  incomePercent: string;
  expensePercent: string;
  incomeValues: number[];
  expenseValues: number[];
}

interface PresetAccountCategoryFlow {
  incomeByCat: Record<string, number>;
  expenseByCat: Record<string, number>;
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
  protected readonly cardSlides = signal<Record<string, AccountChartSlide>>({});

  protected readonly slideTabs: readonly { id: AccountChartSlide; label: string }[] = [
    { id: 'summary', label: 'Ringkasan' },
    { id: 'income', label: 'Pemasukan' },
    { id: 'expense', label: 'Pengeluaran' }
  ];

  // Mock breakdown kategori per rekening (total sinkron: Income 6.2jt, Expense 3.5jt)
  private readonly monthlyAccountCategorySummary: Record<string, PresetAccountCategoryFlow> = {
    BCA: {
      incomeByCat: { PERSONAL: 2000000, FREELANCE: 1500000, BUSINESS: 450000, RESALE: 0, REWARD: 0 },
      expenseByCat: { DAILY_EXPENSE: 900000, SUBSCRIPTION: 0, OPERATIONAL: 350000, SHOPPING: 450000, ENTERTAINMENT: 150000, MAINTENANCE: 150000 }
    },
    'Bank Jago': {
      incomeByCat: { PERSONAL: 400000, FREELANCE: 0, BUSINESS: 150000, RESALE: 0, REWARD: 50000 },
      expenseByCat: { DAILY_EXPENSE: 0, SUBSCRIPTION: 300000, OPERATIONAL: 250000, SHOPPING: 0, ENTERTAINMENT: 50000, MAINTENANCE: 0 }
    },
    Seabank: {
      incomeByCat: { PERSONAL: 850000, FREELANCE: 0, BUSINESS: 0, RESALE: 100000, REWARD: 50000 },
      expenseByCat: { DAILY_EXPENSE: 0, SUBSCRIPTION: 0, OPERATIONAL: 0, SHOPPING: 200000, ENTERTAINMENT: 0, MAINTENANCE: 100000 }
    },
    Gopay: {
      incomeByCat: { PERSONAL: 250000, FREELANCE: 0, BUSINESS: 0, RESALE: 0, REWARD: 100000 },
      expenseByCat: { DAILY_EXPENSE: 150000, SUBSCRIPTION: 0, OPERATIONAL: 0, SHOPPING: 50000, ENTERTAINMENT: 150000, MAINTENANCE: 0 }
    },
    DANA: {
      incomeByCat: { PERSONAL: 200000, FREELANCE: 0, BUSINESS: 0, RESALE: 50000, REWARD: 50000 },
      expenseByCat: { DAILY_EXPENSE: 120000, SUBSCRIPTION: 0, OPERATIONAL: 0, SHOPPING: 50000, ENTERTAINMENT: 80000, MAINTENANCE: 0 }
    }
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
      const preset = this.monthlyAccountCategorySummary[account.name];

      const incomeValues = INCOME_CATEGORIES.map(cat => {
        if (preset) return preset.incomeByCat[cat.key] ?? 0;
        return txList
          .filter(tx => tx.type === 'INCOME' && tx.dest === account.name && tx.category === cat.key)
          .reduce((sum, tx) => sum + tx.amount, 0);
      });

      const expenseValues = EXPENSE_CATEGORIES.map(cat => {
        if (preset) return preset.expenseByCat[cat.key] ?? 0;
        return txList
          .filter(tx => tx.type === 'EXPENSE' && tx.source === account.name && tx.category === cat.key)
          .reduce((sum, tx) => sum + tx.amount, 0);
      });

      const income = incomeValues.reduce((sum, v) => sum + v, 0);
      const expense = expenseValues.reduce((sum, v) => sum + v, 0);
      const totalFlow = income + expense;
      const rawIncomePercent = totalFlow > 0 ? (income / totalFlow) * 100 : 0;
      const incomePercent = rawIncomePercent.toFixed(1);
      const expensePercent = totalFlow > 0 ? Math.max(0, 100 - Number(incomePercent)).toFixed(1) : '0.0';

      return {
        account,
        income,
        expense,
        incomePercent,
        expensePercent,
        incomeValues,
        expenseValues
      };
    });
  });

  @ViewChildren('accountChart') private accountCanvases!: QueryList<ElementRef<HTMLCanvasElement>>;

  private accountCharts = new Map<string, Chart<'doughnut'> | Chart<'bar'>>();
  private pointerStartX = new Map<string, number>();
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
          this.renderAllAccountCharts(this.hasAnimatedCharts);
        });
      }
    });

    this.route.paramMap
      .pipe(takeUntilDestroyed())
      .subscribe(params => {
        const nextGroup = this.parseGroupParam(params.get('group'));
        if (nextGroup === this.selectedAssetGroup()) return;

        this.selectedAssetGroup.set(nextGroup);
        this.cardSlides.set({});
        if (!this.isViewReady) return;

        this.clearTimers();
        this.destroyAllAccountCharts();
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
    this.destroyAllAccountCharts();
  }

  protected getCardSlide(accountId: string): AccountChartSlide {
    return this.cardSlides()[accountId] ?? 'summary';
  }

  protected setCardSlide(accountId: string, slide: AccountChartSlide): void {
    if (this.getCardSlide(accountId) === slide) return;
    this.cardSlides.update(prev => ({ ...prev, [accountId]: slide }));

    const itemIndex = this.selectedAccountDetails().findIndex(d => d.account.id === accountId);
    const canvasRef = this.accountCanvases?.toArray()[itemIndex];
    const item = this.selectedAccountDetails()[itemIndex];
    if (!canvasRef || !item) return;

    this.ngZone.runOutsideAngular(() => {
      this.renderChartForAccount(item, canvasRef.nativeElement, slide, true, true);
    });
  }

  protected stepSlide(accountId: string, delta: -1 | 1): void {
    const current = this.getCardSlide(accountId);
    const idx = this.slideTabs.findIndex(tab => tab.id === current);
    const nextIdx = (idx + delta + this.slideTabs.length) % this.slideTabs.length;
    this.setCardSlide(accountId, this.slideTabs[nextIdx].id);
  }

  protected onPointerDown(accountId: string, event: PointerEvent): void {
    this.pointerStartX.set(accountId, event.clientX);
  }

  protected onPointerUp(accountId: string, event: PointerEvent): void {
    const startX = this.pointerStartX.get(accountId);
    this.pointerStartX.delete(accountId);
    if (startX === undefined) return;

    const deltaX = event.clientX - startX;
    if (Math.abs(deltaX) < 36) return;

    this.stepSlide(accountId, deltaX < 0 ? 1 : -1);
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

  private destroyAllAccountCharts(): void {
    this.accountCharts.forEach(chart => chart.destroy());
    this.accountCharts.clear();
  }

  private mountAccountDetailCharts(): void {
    this.hasAnimatedCharts = false;
    this.ngZone.runOutsideAngular(() => {
      this.renderAllAccountCharts(false);
      this.fillTimerId = setTimeout(() => {
        this.fillTimerId = undefined;
        const details = this.selectedAccountDetails();
        details.forEach(item => {
          const chart = this.accountCharts.get(item.account.id);
          if (!chart) return;
          const slide = this.getCardSlide(item.account.id);
          const targetData = this.getTargetDataForSlide(item, slide);

          if (slide === 'summary') {
            const doughnut = chart as Chart<'doughnut'>;
            doughnut.options.animation = {
              animateRotate: true,
              animateScale: false,
              duration: 750,
              easing: 'easeInOutCubic'
            };
            doughnut.data.datasets[0].data = targetData;
            doughnut.update();
          } else {
            const bar = chart as Chart<'bar'>;
            bar.options.animation = { duration: 600, easing: 'easeOutCubic' };
            bar.data.datasets[0].data = targetData;
            bar.update();
          }
        });
        this.hasAnimatedCharts = true;
      }, 180);
    });
  }

  private renderAllAccountCharts(showFinalImmediately: boolean): void {
    this.lastRenderedDark = this.isDarkMode();
    const details = this.selectedAccountDetails();
    const canvases = this.accountCanvases?.toArray() ?? [];

    this.destroyAllAccountCharts();

    canvases.forEach((canvasRef, index) => {
      const item = details[index];
      if (!item) return;
      const slide = this.getCardSlide(item.account.id);
      this.renderChartForAccount(item, canvasRef.nativeElement, slide, showFinalImmediately, false);
    });
  }

  private renderChartForAccount(
    item: AccountCashflowDetail,
    canvas: HTMLCanvasElement,
    slide: AccountChartSlide,
    showFinalImmediately: boolean,
    animateTransition: boolean
  ): void {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    this.accountCharts.get(item.account.id)?.destroy();

    const isDark = this.isDarkMode();
    const labelColor = isDark ? '#94a3b8' : '#64748b';
    const dpr = Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, 2);
    const targetData = this.getTargetDataForSlide(item, slide);
    const data = showFinalImmediately ? targetData : targetData.map(() => 0);

    if (slide === 'summary') {
      const options = buildDoughnutChartOptions(isDark, labelColor, dpr);
      const chart = new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels: ['Pemasukan', 'Pengeluaran'],
          datasets: [{
            data,
            backgroundColor: [
              getCashflowBarColor('income', isDark),
              getCashflowBarColor('expense', isDark)
            ],
            borderWidth: 2,
            borderColor: isDark ? '#0f172a' : '#ffffff',
            hoverOffset: 0
          }]
        },
        options: animateTransition
          ? { ...options, animation: { animateRotate: true, animateScale: false, duration: 450, easing: 'easeInOutCubic' as const } }
          : options
      });
      this.accountCharts.set(item.account.id, chart);
      return;
    }

    const isIncome = slide === 'income';
    const labels = (isIncome ? INCOME_CATEGORIES : EXPENSE_CATEGORIES).map(c => c.label);
    const options = buildHorizontalBarOptions(isDark, labelColor, dpr, targetData);

    const chart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: isIncome ? 'Pemasukan (Rp)' : 'Pengeluaran (Rp)',
          data,
          backgroundColor: getCashflowBarColor(isIncome ? 'income' : 'expense', isDark),
          borderRadius: 6,
          barPercentage: 0.65
        }]
      },
      options: animateTransition
        ? { ...options, animation: { duration: 450, easing: 'easeOutCubic' as const } }
        : options
    });
    this.accountCharts.set(item.account.id, chart);
  }

  private getTargetDataForSlide(item: AccountCashflowDetail, slide: AccountChartSlide): number[] {
    if (slide === 'income') return [...item.incomeValues];
    if (slide === 'expense') return [...item.expenseValues];
    return [item.income, item.expense];
  }
}
