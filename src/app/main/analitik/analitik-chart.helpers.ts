export interface CategoryDefinition {
  key: string;
  label: string;
  color: string;
}

export const INCOME_CATEGORIES: readonly CategoryDefinition[] = [
  { key: 'PERSONAL', label: 'Personal', color: '#10b981' },
  { key: 'FREELANCE', label: 'Freelance', color: '#3b82f6' },
  { key: 'BUSINESS', label: 'Business', color: '#06b6d4' },
  { key: 'RESALE', label: 'Resale', color: '#f59e0b' },
  { key: 'REWARD', label: 'Reward', color: '#8b5cf6' }
];

export const EXPENSE_CATEGORIES: readonly CategoryDefinition[] = [
  { key: 'DAILY_EXPENSE', label: 'Daily Expense', color: '#f43f5e' },
  { key: 'SUBSCRIPTION', label: 'Subscription', color: '#8b5cf6' },
  { key: 'OPERATIONAL', label: 'Operational', color: '#3b82f6' },
  { key: 'SHOPPING', label: 'Shopping', color: '#f59e0b' },
  { key: 'ENTERTAINMENT', label: 'Entertainment', color: '#ec4899' },
  { key: 'MAINTENANCE', label: 'Maintenance', color: '#14b8a6' }
];

/** Build the 4 most recent month options for the Analitik filter dropdown. */
export function buildRecentMonthOptions(): { value: string; label: string }[] {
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

/** Shared Chart.js bar color matching Dashboard income/expense palette. */
export function getCashflowBarColor(flow: 'income' | 'expense', isDark: boolean): string {
  if (flow === 'income') {
    return isDark ? 'rgba(16, 185, 129, 0.85)' : 'rgba(5, 150, 105, 0.9)';
  }
  return isDark ? 'rgba(244, 63, 94, 0.85)' : 'rgba(225, 29, 72, 0.9)';
}

/** Shared Chart.js tooltip theme options for light/dark mode. */
export function buildChartTooltipOptions(isDark: boolean) {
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

/** Shared Chart.js doughnut options across asset distribution and account detail cards. */
export function buildDoughnutChartOptions(
  isDark: boolean,
  labelColor: string,
  dpr: number,
  compactLegend = false
) {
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
          font: {
            family: 'Plus Jakarta Sans',
            size: compactLegend ? 10 : 11,
            weight: 'bold' as const
          },
          boxWidth: compactLegend ? 8 : 10,
          usePointStyle: true,
          padding: compactLegend ? 10 : 16
        }
      },
      tooltip: buildChartTooltipOptions(isDark)
    }
  };
}

/** Shared horizontal bar options for Income/Expense category breakdown charts. */
export function buildHorizontalBarOptions(isDark: boolean, labelColor: string, dpr: number, values: number[]) {
  return {
    indexAxis: 'y' as const,
    responsive: true,
    maintainAspectRatio: false,
    devicePixelRatio: dpr,
    animation: false as const,
    animations: {
      colors: false as const
    },
    plugins: {
      legend: { display: false },
      tooltip: buildChartTooltipOptions(isDark)
    },
    scales: {
      x: {
        suggestedMax: Math.max(...values, 100000),
        grid: { color: isDark ? 'rgba(51, 65, 85, 0.3)' : 'rgba(226, 232, 240, 0.8)' },
        ticks: {
          color: labelColor,
          font: { family: 'Plus Jakarta Sans', size: 10 },
          callback: (val: string | number) => {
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
          font: { family: 'Plus Jakarta Sans', size: 11, weight: 'bold' as const }
        }
      }
    }
  };
}
