import { fmtCurrency } from './format'

export function baseBarOptions({ textColor, gridColor, showLegend }) {
  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: showLegend, position: 'bottom', labels: { color: textColor, boxWidth: 10, boxHeight: 10, font: { size: 11 } } },
      tooltip: { callbacks: { label: (c) => ' ' + c.dataset.label + ': ' + fmtCurrency(c.parsed.y) } },
    },
    scales: {
      x: { ticks: { color: textColor, font: { size: 10 } }, grid: { display: false } },
      y: { ticks: { color: textColor, font: { size: 10 }, callback: (v) => '₹' + v.toLocaleString('en-IN') }, grid: { color: gridColor } },
    },
  }
}

export function baseDoughnutOptions({ textColor }) {
  return {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '68%',
    plugins: {
      legend: { position: 'bottom', labels: { color: textColor, boxWidth: 8, boxHeight: 8, padding: 10, font: { size: 10 } } },
      tooltip: { callbacks: { label: (c) => ' ' + c.label + ': ' + fmtCurrency(c.parsed) } },
    },
  }
}

export function monthLabel(monthKey) {
  const [y, m] = monthKey.split('-')
  return new Date(parseInt(y, 10), parseInt(m, 10) - 1, 1).toLocaleDateString('en-IN', { month: 'short', year: '2-digit' })
}
