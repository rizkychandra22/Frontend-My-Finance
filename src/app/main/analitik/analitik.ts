import { Component, inject, signal, computed, NgZone, ViewChild, ViewChildren, QueryList, ElementRef, AfterViewInit, OnDestroy, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Chart } from 'chart.js/auto';
import { Account, AccountRole, AccountType } from '../../core/models/finance.models';
import { FinanceService } from '../../core/services/finance.service';

export interface AccountChartDetail {
  account: Account;
  sharePercent: number;
  otherPercent: number;
  otherBalance: number;
  otherLabel: string;
}

@Component({
  selector: 'app-analitik',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './analitik.html'
})
export class AnalitikComponent implements AfterViewInit, OnDestroy {
  private readonly ngZone = inject(NgZone);
  private readonly finance = inject(FinanceService);

  protected readonly isDarkMode = this.finance.isDarkMode;
  protected readonly accounts = this.finance.accounts;
  protected readonly monthOptions = this.buildRecentMonthOptions();
  protected readonly isIncomeCategoryMode = signal(false);
  protected readonly selectedAssetGroup = signal<AccountType | null>(null);

  protected readonly bankTotal = computed(() =>
    this.accounts()
      .filter(acc => acc.type === 'BANK')
      .reduce((sum, acc) => sum + acc.balance, 0)
  );

  protected readonly ewalletTotal = computed(() =>
    this.accounts()
      .filter(acc => acc.type === 'E-WALLET')
      .reduce((sum, acc) => sum + acc.balance, 0)
  );

  protected readonly bankRatio = computed(() => {
    const total = this.bankTotal() + this.ewalletTotal();
    if (total <= 0) return '0.0';
    return ((this.bankTotal() / total) * 100).toFixed(1);
  });

  protected readonly ewalletRatio = computed(() => {
    const total = this.bankTotal() + this.ewalletTotal();
    if (total <= 0) return '0.0';
    return (100 - Number(this.bankRatio())).toFixed(1);
  });

  protected readonly selectedAccountDetails = computed<AccountChartDetail[]>(() => {
    const group = this.selectedAssetGroup();
    if (!group) return [];

    const groupAccounts = this.accounts().filter(acc => acc.type === group);
    const groupTotal = groupAccounts.reduce((sum, acc) => sum + acc.balance, 0);
    const otherLabel = group === 'BANK' ? 'Bank Lainnya' : 'E-Wallet Lainnya';

    return groupAccounts.map(account => {
      const rawShare = groupTotal > 0 ? (account.balance / groupTotal) * 100 : 0;
      const sharePercent = Number(rawShare.toFixed(1));
      const otherPercent = Number(Math.max(0, 100 - sharePercent).toFixed(1));
      const otherBalance = Math.max(0, groupTotal - account.balance);

      return {
        account,
        sharePercent,
        otherPercent,
        otherBalance,
        otherLabel
      };
    });
  });

  @ViewChild('distributionChart') private distCanvas?: ElementRef<HTMLCanvasElement>;
  @ViewChild('categoryChart') private catCanvas?: ElementRef<HTMLCanvasElement>;
  @ViewChildren('accountChart') private accountCanvases!: QueryList<ElementRef<HTMLCanvasElement>>;

  private readonly distLabels = ['Rekening Bank', 'Dompet E-Wallet'];
  private readonly expenseLabels = ['Daily Expense', 'Subscription', 'Operational', 'Shopping', 'Entertainment', 'Maintenance'];
  private readonly expenseValues = [1500000, 300000, 500000, 850000, 600000, 250000];
  private readonly incomeLabels = ['Personal', 'Freelance', 'Business', 'Resale', 'Reward'];
  private readonly incomeValues = [4500000, 1500000, 850000, 400000, 250000];

  private distChart?: Chart<'doughnut'>;
  private catChart?: Chart<'bar'>;
  private accountCharts: Chart<'doughnut'>[] = [];
  private isViewReady = false;
  private hasAnimatedCharts = false;
  private lastRenderedDark?: boolean;
  private fillTimerId?: ReturnType<typeof setTimeout>;
  private detailTimerId?: ReturnType<typeof setTimeout>;
  private detailFillTimerId?: ReturnType<typeof setTimeout>;

  constructor() {
    effect(() => {
      const isDark = this.isDarkMode();
      if (this.isViewReady && this.lastRenderedDark !== isDark) {
        this.ngZone.runOutsideAngular(() => {
          if (this.selectedAssetGroup()) {
            this.renderAccountDetailCharts(true);
          } else {
            this.renderCharts(this.hasAnimatedCharts);
          }
        });
      }
    });
  }

  ngAfterViewInit(): void {
    this.isViewReady = true;
    this.mountOverviewCharts();
  }

  protected openAssetDetail(group: AccountType): void {
    this.clearTimers();
    this.destroyOverviewCharts();
    this.destroyAccountDetailCharts();
    this.selectedAssetGroup.set(group);

    this.ngZone.runOutsideAngular(() => {
      this.detailTimerId = setTimeout(() => {
        this.detailTimerId = undefined;
        this.renderAccountDetailCharts(false);
        this.detailFillTimerId = setTimeout(() => {
          this.detailFillTimerId = undefined;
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
            chart.data.datasets[0].data = [item.account.balance, item.otherBalance];
            chart.update();
          });
        }, 100);
      }, 0);
    });
  }

  protected closeAssetDetail(): void {
    this.clearTimers();
    this.destroyAccountDetailCharts();
    this.selectedAssetGroup.set(null);

    this.ngZone.runOutsideAngular(() => {
      this.detailTimerId = setTimeout(() => {
        this.detailTimerId = undefined;
        this.mountOverviewCharts();
      }, 0);
    });
  }

  protected getRoleBadgeLabel(role: AccountRole): string {
    if (role === 'SAVINGS_VAULT') return 'Savings Vault';
    if (role === 'DAILY_OPERATIONAL') return 'Daily Pocket';
    return 'Subscription';
  }

  protected getRoleBadgeClass(index: number): string {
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

  protected getAccountNominalClass(index: number): string {
    const variant = index % 3;
    if (variant === 0) return 'text-cyan-500';
    if (variant === 1) return 'text-blue-500';
    return 'text-purple-500';
  }

  private getAccountSliceColor(index: number): string {
    const variant = index % 3;
    if (variant === 0) return '#06b6d4'; // Cyan
    if (variant === 1) return '#3b82f6'; // Cobalt Blue
    return '#8b5cf6'; // Purple
  }

  private clearTimers(): void {
    if (this.fillTimerId !== undefined) {
      clearTimeout(this.fillTimerId);
      this.fillTimerId = undefined;
    }
    if (this.detailTimerId !== undefined) {
      clearTimeout(this.detailTimerId);
      this.detailTimerId = undefined;
    }
    if (this.detailFillTimerId !== undefined) {
      clearTimeout(this.detailFillTimerId);
      this.detailFillTimerId = undefined;
    }
  }

  private destroyOverviewCharts(): void {
    this.distChart?.destroy();
    this.distChart = undefined;
    this.catChart?.destroy();
    this.catChart = undefined;
  }

  private destroyAccountDetailCharts(): void {
    this.accountCharts.forEach(chart => chart.destroy());
    this.accountCharts = [];
  }

  private mountOverviewCharts(): void {
    const distValues = [this.bankTotal(), this.ewalletTotal()];
    this.ngZone.runOutsideAngular(() => {
      // Mount empty baselines first so ResizeObserver and tab transition finish before animating.
      this.renderCharts(false);
      this.fillTimerId = setTimeout(() => {
        this.fillTimerId = undefined;
        if (this.distChart) {
          this.distChart.options.animation = {
            animateRotate: true,
            animateScale: false,
            duration: 950,
            easing: 'easeInOutCubic'
          };
          this.distChart.data.datasets[0].data = distValues;
          this.distChart.update();
        }
        if (this.catChart) {
          const activeCategoryValues = this.isIncomeCategoryMode() ? this.incomeValues : this.expenseValues;
          this.catChart.options.animation = {
            duration: 950,
            easing: 'easeOutCubic'
          };
          this.catChart.data.datasets[0].data = [...activeCategoryValues];
          this.catChart.update();
        }
        this.hasAnimatedCharts = true;
      }, 180);
    });
  }

  protected toggleCategoryChartMode(): void {
    const nextIsIncome = !this.isIncomeCategoryMode();
    this.isIncomeCategoryMode.set(nextIsIncome);

    if (!this.catChart) return;
    const isDark = this.isDarkMode();
    const activeLabels = nextIsIncome ? this.incomeLabels : this.expenseLabels;
    const activeValues = nextIsIncome ? this.incomeValues : this.expenseValues;

    this.ngZone.runOutsideAngular(() => {
      if (!this.catChart) return;
      this.catChart.data.labels = [...activeLabels];
      this.catChart.data.datasets[0].label = nextIsIncome ? 'Pemasukan (Rp)' : 'Pengeluaran (Rp)';
      this.catChart.data.datasets[0].data = [...activeValues];
      this.catChart.data.datasets[0].backgroundColor = this.getCategoryBarColor(nextIsIncome, isDark);

      const xScale = this.catChart.options.scales?.['x'];
      if (xScale) {
        xScale.suggestedMax = Math.max(...activeValues);
      }
      this.catChart.options.animation = {
        duration: 450,
        easing: 'easeOutCubic'
      };
      this.catChart.update();
    });
  }

  private getCategoryBarColor(isIncome: boolean, isDark: boolean): string {
    if (isIncome) {
      return isDark ? 'rgba(16, 185, 129, 0.85)' : 'rgba(5, 150, 105, 0.85)';
    }
    return isDark ? 'rgba(99, 102, 241, 0.85)' : 'rgba(79, 70, 229, 0.85)';
  }

  ngOnDestroy(): void {
    this.clearTimers();
    this.destroyOverviewCharts();
    this.destroyAccountDetailCharts();
  }

  private buildRecentMonthOptions(): { value: string; label: string }[] {
    const monthNames = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];
    const now = new Date();
    const options: { value: string; label: string }[] = [];
    for (let offset = 0; offset < 4; offset++) {
      const d = new Date(now.getFullYear(), now.getMonth() - offset, 1);
      const year = d.getFullYear();
      const monthIndex = d.getMonth();
      const value = `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
      options.push({ value, label: `${monthNames[monthIndex]} ${year}` });
    }
    return options;
  }

  private buildTooltipOptions(isDark: boolean) {
    return {
      backgroundColor: isDark ? '#0f172a' : '#ffffff',
      titleColor: isDark ? '#f8fafc' : '#0f172a',
      bodyColor: isDark ? '#cbd5e1' : '#334155',
      borderColor: isDark ? '#334155' : '#e2e8f0',
      borderWidth: 1,
      padding: 10,
      cornerRadius: 10,
      callbacks: {
        label: (item: { raw: unknown }) => ` Rp ${(item.raw as number).toLocaleString('id-ID')}`
      }
    };
  }

  private buildDoughnutOptions(isDark: boolean, labelColor: string, dpr: number) {
    return {
      responsive: true,
      maintainAspectRatio: false,
      devicePixelRatio: dpr,
      cutout: '72%',
      animation: false as const,
      animations: {
        colors: false as const
      },
      transitions: {
        active: {
          animation: {
            duration: 0
          }
        }
      },
      plugins: {
        legend: {
          position: 'bottom' as const,
          labels: {
            color: labelColor,
            font: { family: 'Plus Jakarta Sans', size: 11, weight: 'bold' as const },
            usePointStyle: true,
            padding: 16
          }
        },
        tooltip: this.buildTooltipOptions(isDark)
      }
    };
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

      const data = showFinalImmediately ? [item.account.balance, item.otherBalance] : [0, 0];
      const mutedSliceColor = isDark ? '#1e293b' : '#cbd5e1';

      const chart = new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels: [item.account.name, item.otherLabel],
          datasets: [{
            data,
            backgroundColor: [
              this.getAccountSliceColor(index),
              mutedSliceColor
            ],
            borderWidth: 2,
            borderColor: isDark ? '#0f172a' : '#ffffff',
            hoverOffset: 0
          }]
        },
        options: this.buildDoughnutOptions(isDark, labelColor, dpr)
      });

      this.accountCharts.push(chart);
    });
  }

  private renderCharts(showFinalChartsImmediately: boolean): void {
    const isDark = this.isDarkMode();
    this.lastRenderedDark = isDark;
    const labelColor = isDark ? '#94a3b8' : '#64748b';
    const tooltipOptions = this.buildTooltipOptions(isDark);
    const dpr = Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, 2);

    // 1. Distribution Chart (Bank vs E-Wallet) - stays in place, fills smoothly via circular rotate
    if (this.distCanvas) {
      const ctx = this.distCanvas.nativeElement.getContext('2d');
      if (ctx) {
        if (this.distChart) this.distChart.destroy();
        const distValues = [this.bankTotal(), this.ewalletTotal()];
        const initialDistData = showFinalChartsImmediately
          ? distValues
          : [0, 0];

        this.distChart = new Chart(ctx, {
          type: 'doughnut',
          data: {
            labels: this.distLabels,
            datasets: [{
              data: initialDistData,
              backgroundColor: [
                '#3b82f6', // Cobalt Blue
                '#10b981'  // Emerald
              ],
              borderWidth: 2,
              borderColor: isDark ? '#0f172a' : '#ffffff',
              hoverOffset: 0
            }]
          },
          options: this.buildDoughnutOptions(isDark, labelColor, dpr)
        });
      }
    }

    // 2. Category Breakdown (Expense / Income) - smooth left-to-right filling animation
    if (this.catCanvas) {
      const ctx = this.catCanvas.nativeElement.getContext('2d');
      if (ctx) {
        if (this.catChart) this.catChart.destroy();
        const isIncome = this.isIncomeCategoryMode();
        const activeLabels = isIncome ? this.incomeLabels : this.expenseLabels;
        const activeValues = isIncome ? this.incomeValues : this.expenseValues;
        const initialCategoryData = showFinalChartsImmediately
          ? [...activeValues]
          : activeValues.map(() => 0);

        this.catChart = new Chart(ctx, {
          type: 'bar',
          data: {
            labels: [...activeLabels],
            datasets: [{
              label: isIncome ? 'Pemasukan (Rp)' : 'Pengeluaran (Rp)',
              data: initialCategoryData,
              backgroundColor: this.getCategoryBarColor(isIncome, isDark),
              borderRadius: 8,
              barPercentage: 0.65
            }]
          },
          options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            devicePixelRatio: dpr,
            animation: false,
            animations: {
              colors: false
            },
            plugins: {
              legend: { display: false },
              tooltip: tooltipOptions
            },
            scales: {
              x: {
                suggestedMax: Math.max(...activeValues),
                grid: { color: isDark ? 'rgba(51, 65, 85, 0.3)' : 'rgba(226, 232, 240, 0.8)' },
                ticks: {
                  color: labelColor,
                  font: { family: 'Plus Jakarta Sans', size: 10 },
                  callback: (val) => {
                    const num = Number(val);
                    if (num >= 1000000) {
                      return `${Number((num / 1000000).toFixed(1))} jt`;
                    }
                    return `${(num / 1000).toFixed(0)} rb`;
                  }
                }
              },
              y: {
                grid: { display: false },
                ticks: {
                  color: labelColor,
                  font: { family: 'Plus Jakarta Sans', size: 11, weight: 'bold' }
                }
              }
            }
          }
        });
      }
    }
  }
}
