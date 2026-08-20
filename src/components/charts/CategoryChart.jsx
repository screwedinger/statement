import { useMemo } from 'react'
import { Doughnut } from 'react-chartjs-2'
import '../../lib/chartSetup'
import { useChartColors } from '../../lib/useChartColors'
import { baseDoughnutOptions } from '../../lib/chartOptions'
import { colorFor } from '../../lib/categorizer'
import ChartCard from './ChartCard'

export default function CategoryChart({ rows, onCategoryClick }) {
  const { textColor } = useChartColors()

  const { cats, values } = useMemo(() => {
    const byCat = {}
    rows.filter((t) => t.withdrawal > 0).forEach((t) => {
      byCat[t.category] = (byCat[t.category] || 0) + t.withdrawal
    })
    const cats = Object.keys(byCat).sort((a, b) => byCat[b] - byCat[a])
    return { cats, values: cats.map((c) => byCat[c]) }
  }, [rows])

  const data = {
    labels: cats,
    datasets: [{ data: values, backgroundColor: cats.map(colorFor), borderColor: '#141020', borderWidth: 2, hoverOffset: 6 }],
  }

  const options = {
    ...baseDoughnutOptions({ textColor }),
    onClick: (evt, elements) => {
      if (!elements.length) return
      const cat = cats[elements[0].index]
      onCategoryClick?.(cat)
    },
  }

  return (
    <ChartCard
      title="Expense Breakdown"
      isEmpty={cats.length === 0}
      footer="Tap a slice to filter the whole dashboard by that category."
    >
      <Doughnut data={data} options={options} />
    </ChartCard>
  )
}
