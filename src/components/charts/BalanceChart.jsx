import { useMemo } from 'react'
import { Line } from 'react-chartjs-2'
import '../../lib/chartSetup'
import { useChartColors } from '../../lib/useChartColors'
import { fmtCurrency } from '../../lib/format'
import { formatDate } from '../../lib/parser'
import ChartCard from './ChartCard'

export default function BalanceChart({ rows }) {
  const { textColor, gridColor } = useChartColors()

  const withDate = useMemo(() => rows.filter((t) => t.date), [rows])
  const labels = useMemo(() => withDate.map((t) => formatDate(t.date)), [withDate])
  const values = useMemo(() => withDate.map((t) => t.balance), [withDate])

  const data = {
    labels,
    datasets: [
      {
        label: 'Balance',
        data: values,
        borderColor: '#8b5cf6',
        backgroundColor: 'rgba(139,92,246,0.14)',
        fill: true,
        tension: 0.3,
        pointRadius: 0,
        pointHoverRadius: 4,
        borderWidth: 2,
      },
    ],
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { display: false },
      tooltip: { callbacks: { label: (c) => ' ' + fmtCurrency(c.parsed.y) } },
    },
    scales: {
      x: { ticks: { color: textColor, font: { size: 9 }, maxTicksLimit: 8 }, grid: { display: false } },
      y: { ticks: { color: textColor, font: { size: 10 }, callback: (v) => '₹' + v.toLocaleString('en-IN') }, grid: { color: gridColor } },
    },
  }

  return (
    <ChartCard title="Balance Over Time" badge="Trend" height="h-56" isEmpty={withDate.length < 2}>
      <Line data={data} options={options} />
    </ChartCard>
  )
}
