import { useMemo } from 'react'
import { Bar } from 'react-chartjs-2'
import '../../lib/chartSetup'
import { useChartColors } from '../../lib/useChartColors'
import { baseBarOptions, monthLabel } from '../../lib/chartOptions'
import ChartCard from './ChartCard'

export default function MonthlyChart({ rows }) {
  const { textColor, gridColor } = useChartColors()

  const { labels, income, expense } = useMemo(() => {
    const byMonth = {}
    rows.forEach((t) => {
      if (!t.date) return
      const key = t.date.getFullYear() + '-' + String(t.date.getMonth() + 1).padStart(2, '0')
      if (!byMonth[key]) byMonth[key] = { income: 0, expense: 0 }
      byMonth[key].income += t.deposit
      byMonth[key].expense += t.withdrawal
    })
    const months = Object.keys(byMonth).sort()
    return {
      labels: months.map(monthLabel),
      income: months.map((m) => byMonth[m].income),
      expense: months.map((m) => byMonth[m].expense),
    }
  }, [rows])

  const data = {
    labels,
    datasets: [
      { label: 'Money in', data: income, backgroundColor: '#10b981', borderRadius: 6, maxBarThickness: 26 },
      { label: 'Money out', data: expense, backgroundColor: '#f43f5e', borderRadius: 6, maxBarThickness: 26 },
    ],
  }

  return (
    <ChartCard title="Monthly cash flow" badge="Monthly" colSpan="lg:col-span-2" isEmpty={labels.length === 0}>
      <Bar data={data} options={baseBarOptions({ textColor, gridColor, showLegend: true })} />
    </ChartCard>
  )
}
