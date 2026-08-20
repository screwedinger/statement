import { useMemo } from 'react'
import { Bar } from 'react-chartjs-2'
import '../../lib/chartSetup'
import { useChartColors } from '../../lib/useChartColors'
import { fmtCurrency } from '../../lib/format'
import { monthLabel } from '../../lib/chartOptions'
import { colorFor } from '../../lib/categorizer'
import ChartCard from './ChartCard'

export default function CategoryTrendChart({ rows }) {
  const { textColor, gridColor } = useChartColors()

  const { labels, datasets, hasData } = useMemo(() => {
    const totalsByCat = {}
    rows.filter((t) => t.withdrawal > 0).forEach((t) => {
      totalsByCat[t.category] = (totalsByCat[t.category] || 0) + t.withdrawal
    })
    const topCats = Object.keys(totalsByCat)
      .sort((a, b) => totalsByCat[b] - totalsByCat[a])
      .slice(0, 5)

    const byMonth = {}
    rows.filter((t) => t.date && t.withdrawal > 0).forEach((t) => {
      const key = t.date.getFullYear() + '-' + String(t.date.getMonth() + 1).padStart(2, '0')
      if (!byMonth[key]) byMonth[key] = {}
      byMonth[key][t.category] = (byMonth[key][t.category] || 0) + t.withdrawal
    })
    const months = Object.keys(byMonth).sort()
    const labels = months.map(monthLabel)

    if (months.length === 0 || topCats.length === 0) {
      return { labels: [], datasets: [], hasData: false }
    }

    const datasets = topCats.map((cat) => ({
      label: cat,
      backgroundColor: colorFor(cat),
      borderRadius: 4,
      maxBarThickness: 28,
      data: months.map((m) => byMonth[m][cat] || 0),
    }))
    datasets.push({
      label: 'Other',
      backgroundColor: '#64748b',
      borderRadius: 4,
      maxBarThickness: 28,
      data: months.map((m) => {
        const monthTotal = Object.values(byMonth[m]).reduce((s, v) => s + v, 0)
        const topTotal = topCats.reduce((s, c) => s + (byMonth[m][c] || 0), 0)
        return monthTotal - topTotal
      }),
    })

    return { labels, datasets, hasData: true }
  }, [rows])

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'bottom', labels: { color: textColor, boxWidth: 10, boxHeight: 10, font: { size: 10 } } },
      tooltip: { callbacks: { label: (c) => ' ' + c.dataset.label + ': ' + fmtCurrency(c.parsed.y) } },
    },
    scales: {
      x: { stacked: true, ticks: { color: textColor, font: { size: 10 } }, grid: { display: false } },
      y: { stacked: true, ticks: { color: textColor, font: { size: 10 }, callback: (v) => '₹' + v.toLocaleString('en-IN') }, grid: { color: gridColor } },
    },
  }

  return (
    <ChartCard title="Top Categories Over Time" badge="Monthly · stacked" colSpan="lg:col-span-2" isEmpty={!hasData}>
      <Bar data={{ labels, datasets }} options={options} />
    </ChartCard>
  )
}
