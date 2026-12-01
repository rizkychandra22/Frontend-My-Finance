import { Component, input, ViewChild, ElementRef, AfterViewInit, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Chart } from 'chart.js/auto';

@Component({
  selector: 'app-analitik',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './analitik.html'
})
export class AnalitikComponent implements AfterViewInit {
  readonly isDarkMode = input.required<boolean>();

  @ViewChild('distributionChart') private distCanvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild('categoryChart') private catCanvas!: ElementRef<HTMLCanvasElement>;

  private distChart?: Chart;
  private catChart?: Chart;

  constructor() {
    effect(() => {
      const _ = this.isDarkMode();
      if (this.distCanvas && this.catCanvas) {
        this.renderCharts();
      }
    });
  }

  ngAfterViewInit(): void {
    this.renderCharts();
  }

  private renderCharts(): void {
    const isDark = this.isDarkMode();
    const labelColor = isDark ? '#94a3b8' : '#64748b';

    // 1. Distribution Chart (Bank vs E-Wallet)
    if (this.distCanvas) {
      const ctx = this.distCanvas.nativeElement.getContext('2d');
      if (ctx) {
        if (this.distChart) this.distChart.destroy();
        this.distChart = new Chart(ctx, {
          type: 'doughnut',
          data: {
            labels: ['Rekening Bank', 'Dompet E-Wallet'],
            datasets: [{
              data: [25200000, 650000],
              backgroundColor: [
                '#3b82f6', // Cobalt Blue
                '#10b981'  // Emerald
              ],
              borderWidth: isDark ? 2 : 2,
              borderColor: isDark ? '#0f172a' : '#ffffff',
              hoverOffset: 0
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '72%',
            animation: false,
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
              tooltip: {
                backgroundColor: isDark ? '#0f172a' : '#ffffff',
                titleColor: isDark ? '#f8fafc' : '#0f172a',
                bodyColor: isDark ? '#cbd5e1' : '#334155',
                borderColor: isDark ? '#334155' : '#e2e8f0',
                borderWidth: 1,
                padding: 10,
                cornerRadius: 10,
                callbacks: {
                  label: (item) => ` Rp ${(item.raw as number).toLocaleString('id-ID')}`
                }
              }
            }
          }
        });
      }
    }

    // 2. Category Expense Breakdown
    if (this.catCanvas) {
      const ctx = this.catCanvas.nativeElement.getContext('2d');
      if (ctx) {
        if (this.catChart) this.catChart.destroy();
        this.catChart = new Chart(ctx, {
          type: 'bar',
          data: {
            labels: ['Kebutuhan Harian', 'Langganan & AI', 'Belanja', 'Hiburan/Nongkrong', 'Kesehatan'],
            datasets: [{
              label: 'Pengeluaran (Rp)',
              data: [1500000, 300000, 850000, 600000, 250000],
              backgroundColor: isDark ? 'rgba(99, 102, 241, 0.85)' : 'rgba(79, 70, 229, 0.85)',
              borderRadius: 8,
              barPercentage: 0.65
            }]
          },
          options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { display: false },
              tooltip: {
                backgroundColor: isDark ? '#0f172a' : '#ffffff',
                titleColor: isDark ? '#f8fafc' : '#0f172a',
                bodyColor: isDark ? '#cbd5e1' : '#334155',
                borderColor: isDark ? '#334155' : '#e2e8f0',
                borderWidth: 1,
                padding: 10,
                cornerRadius: 10,
                callbacks: {
                  label: (item) => ` Rp ${(item.raw as number).toLocaleString('id-ID')}`
                }
              }
            },
            scales: {
              x: {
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
