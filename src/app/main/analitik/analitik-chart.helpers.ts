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
export function buildDoughnutChartOptions(isDark: boolean, labelColor: string, dpr: number) {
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
      tooltip: buildChartTooltipOptions(isDark)
    }
  };
}
