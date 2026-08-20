import { useMemo } from 'react'
import { Bar } from 'react-chartjs-2'
import '../../lib/chartSetup'
import { useChartColors } from '../../lib/useChartColors'
import { fmtCurrency } from '../../lib/format'
import ChartCard from './ChartCard'

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export default function WeekdayChart({ rows }) {
  const { textColor, gridColor } = useChartColors()

  const { averages, hasDates } = useMemo(() => {
    const sums = [0, 0, 0, 0, 0, 0, 0]
    const uniqueDatesByDay = [new Set(), new Set(), new Set(), new Set(), new Set(), new Set(), new Set()]
    rows
      .filter((t) => t.date && t.withdrawal > 0)
      .forEach((t) => {
        const day = t.date.getDay()
        sums[day] += t.withdrawal
        uniqueDatesByDay[day].add(t.dateStr)
      })
    const averages = sums.map((s, i) => (uniqueDatesByDay[i].size ? s / uniqueDatesByDay[i].size : 0))
    return { averages, hasDates: rows.some((t) => t.date) }
  }, [rows])

  const data = {
    labels: DAY_NAMES,
    datasets: [{ data: averages, backgroundColor: '#14b8a6', borderRadius: 6, maxBarThickness: 30 }],
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { callbacks: { label: (c) => ' Avg: ' + fmtCurrency(c.parsed.y) } },
    },
    scales: {
      x: { ticks: { color: textColor, font: { size: 10 } }, grid: { display: false } },
      y: { ticks: { color: textColor, font: { size: 10 }, callback: (v) => '₹' + v.toLocaleString('en-IN') }, grid: { color: gridColor } },
    },
  }

  return (
    <ChartCard title="Spend by Weekday" isEmpty={!hasDates}>
      <Bar data={data} options={options} />
    </ChartCard>
  )
}
