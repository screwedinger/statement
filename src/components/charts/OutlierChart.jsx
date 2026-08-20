import { useMemo } from 'react'
import { Scatter } from 'react-chartjs-2'
import '../../lib/chartSetup'
import { useChartColors } from '../../lib/useChartColors'
import { fmtCurrency } from '../../lib/format'
import ChartCard from './ChartCard'

export default function OutlierChart({ rows, outlierIds }) {
  const { textColor, gridColor } = useChartColors()

  const { normalPts, outlierPts, hasData } = useMemo(() => {
    const expenseRows = rows.filter((t) => t.date && t.withdrawal > 0)
    const normalPts = []
    const outlierPts = []
    expenseRows.forEach((t) => {
      const pt = { x: t.date.getTime(), y: t.withdrawal, meta: t }
      if (outlierIds.has(t.id)) outlierPts.push(pt)
      else normalPts.push(pt)
    })
    return { normalPts, outlierPts, hasData: expenseRows.length > 0 }
  }, [rows, outlierIds])

  const data = {
    datasets: [
      { label: 'Normal', data: normalPts, backgroundColor: 'rgba(139,92,246,0.55)', pointRadius: 4, pointHoverRadius: 6 },
      { label: 'Outlier', data: outlierPts, backgroundColor: '#dc2626', pointRadius: 6, pointHoverRadius: 8, borderColor: '#fca5a5', borderWidth: 1 },
    ],
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'bottom', labels: { color: textColor, boxWidth: 10, boxHeight: 10, font: { size: 10 } } },
      tooltip: {
        callbacks: {
          label: (c) => {
            const t = c.raw.meta
            return ' ' + fmtCurrency(t.withdrawal) + ' — ' + t.remarks.slice(0, 40)
          },
        },
      },
    },
    scales: {
      x: {
        type: 'linear',
        ticks: { color: textColor, font: { size: 9 }, callback: (v) => new Date(v).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }) },
        grid: { color: gridColor },
      },
      y: { ticks: { color: textColor, font: { size: 10 }, callback: (v) => '₹' + v.toLocaleString('en-IN') }, grid: { color: gridColor } },
    },
  }

  return (
    <ChartCard
      title="Transaction Size & Outliers"
      badge="Flagged in red"
      badgeColor="rgba(220,38,38,0.15)"
      badgeTextColor="var(--danger)"
      colSpan="lg:col-span-2"
      isEmpty={!hasData}
    >
      <Scatter data={data} options={options} />
    </ChartCard>
  )
}
