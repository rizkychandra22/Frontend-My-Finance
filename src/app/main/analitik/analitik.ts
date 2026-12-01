import { Component, inject, NgZone, ViewChild, ElementRef, AfterViewInit, OnDestroy, effect } from '@angular/core';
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

  @ViewChild('distributionChart') private distCanvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild('categoryChart') private catCanvas!: ElementRef<HTMLCanvasElement>;

  private readonly distLabels = ['Rekening Bank', 'Dompet E-Wallet'];
  private readonly distValues = [25200000, 650000];
  private readonly expenseLabels = ['Kebutuhan Harian', 'Langganan & AI', 'Belanja', 'Hiburan/Nongkrong', 'Kesehatan'];
  private readonly expenseValues = [1500000, 300000, 850000, 600000, 250000];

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
          this.catChart.options.animation = {
            duration: 950,
            easing: 'easeOutCubic'
          };
          this.catChart.data.datasets[0].data = [...this.expenseValues];
          this.catChart.update();
        }
        this.hasAnimatedCharts = true;
      }, 180);
    });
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

    // 2. Category Expense Breakdown - smooth left-to-right filling animation
    if (this.catCanvas) {
      const ctx = this.catCanvas.nativeElement.getContext('2d');
      if (ctx) {
        if (this.catChart) this.catChart.destroy();
        const initialExpenseData = showFinalChartsImmediately
          ? [...this.expenseValues]
          : this.expenseValues.map(() => 0);

        this.catChart = new Chart(ctx, {
          type: 'bar',
          data: {
            labels: this.expenseLabels,
            datasets: [{
              label: 'Pengeluaran (Rp)',
              data: initialExpenseData,
              backgroundColor: isDark ? 'rgba(99, 102, 241, 0.85)' : 'rgba(79, 70, 229, 0.85)',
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
                suggestedMax: Math.max(...this.expenseValues),
                grid: { color: isDark ? 'rgba(51, 65, 85, 0.3)' : 'rgba(226, 232, 240, 0.8)' },
                ticks: {
                  color: labelColor,
                  font: { family: 'Plus Jakarta Sans', size: 10 },
                  callback: (val) => `${(Number(val) / 1000).toFixed(0)} rb`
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
