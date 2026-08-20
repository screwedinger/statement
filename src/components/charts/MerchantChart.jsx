import { useMemo } from 'react'
import { Bar } from 'react-chartjs-2'
import '../../lib/chartSetup'
import { useChartColors } from '../../lib/useChartColors'
import { fmtCurrency } from '../../lib/format'
import ChartCard from './ChartCard'

export default function MerchantChart({ rows }) {
  const { textColor, gridColor } = useChartColors()

  const top = useMemo(() => {
    const byMerchant = {}
    rows.forEach((t) => {
      const amt = t.withdrawal + t.deposit
      if (amt <= 0) return
      byMerchant[t.merchant] = (byMerchant[t.merchant] || 0) + amt
    })
    return Object.entries(byMerchant)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
  }, [rows])

  const data = {
    labels: top.map((t) => t[0]),
    datasets: [{ data: top.map((t) => t[1]), backgroundColor: '#8b5cf6', borderRadius: 6, maxBarThickness: 20 }],
  }

  const options = {
    indexAxis: 'y',
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { callbacks: { label: (c) => ' ' + fmtCurrency(c.parsed.x) } },
    },
    scales: {
      x: { ticks: { color: textColor, font: { size: 10 } }, grid: { color: gridColor } },
      y: { ticks: { color: textColor, font: { size: 10 } }, grid: { display: false } },
    },
  }

  return (
    <ChartCard title="Top 10 Merchants" badge="By volume" height="h-80" isEmpty={top.length === 0}>
      <Bar data={data} options={options} />
    </ChartCard>
  )
}
