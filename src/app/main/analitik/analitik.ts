import { Component, inject, signal, NgZone, ViewChild, ElementRef, AfterViewInit, OnDestroy, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Chart } from 'chart.js/auto';
import { FinanceService } from '../../core/services/finance.service';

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
  protected readonly monthOptions = this.buildRecentMonthOptions();
  protected readonly isIncomeCategoryMode = signal(false);

  @ViewChild('distributionChart') private distCanvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild('categoryChart') private catCanvas!: ElementRef<HTMLCanvasElement>;

  private readonly distLabels = ['Rekening Bank', 'Dompet E-Wallet'];
  private readonly distValues = [25200000, 650000];
  private readonly expenseLabels = ['Daily Expense', 'Subscription', 'Operational', 'Shopping', 'Entertainment', 'Maintenance'];
  private readonly expenseValues = [1500000, 300000, 500000, 850000, 600000, 250000];
  private readonly incomeLabels = ['Personal', 'Freelance', 'Business', 'Resale', 'Reward'];
  private readonly incomeValues = [4500000, 1500000, 850000, 400000, 250000];

  private distChart?: Chart<'doughnut'>;
  private catChart?: Chart<'bar'>;
  private isViewReady = false;
  private hasAnimatedCharts = false;
  private lastRenderedDark?: boolean;
  private fillTimerId?: ReturnType<typeof setTimeout>;

  constructor() {
    effect(() => {
      const isDark = this.isDarkMode();
      if (this.isViewReady && this.lastRenderedDark !== isDark) {
        this.ngZone.runOutsideAngular(() => {
          this.renderCharts(this.hasAnimatedCharts);
        });
      }
    });
  }

  ngAfterViewInit(): void {
    this.isViewReady = true;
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
          this.distChart.data.datasets[0].data = [...this.distValues];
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
    if (this.fillTimerId !== undefined) {
      clearTimeout(this.fillTimerId);
    }
    this.distChart?.destroy();
    this.catChart?.destroy();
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
        const initialDistData = showFinalChartsImmediately
          ? [...this.distValues]
          : this.distValues.map(() => 0);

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
          options: {
            responsive: true,
            maintainAspectRatio: false,
            devicePixelRatio: dpr,
            cutout: '72%',
            animation: false,
            animations: {
              colors: false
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
                position: 'bottom',
                labels: {
                  color: labelColor,
                  font: { family: 'Plus Jakarta Sans', size: 11, weight: 'bold' },
                  usePointStyle: true,
                  padding: 16
                }
              },
              tooltip: tooltipOptions
            }
          }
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
