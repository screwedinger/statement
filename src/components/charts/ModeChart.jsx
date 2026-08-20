import { useMemo } from 'react'
import { Doughnut } from 'react-chartjs-2'
import '../../lib/chartSetup'
import { useChartColors } from '../../lib/useChartColors'
import { baseDoughnutOptions } from '../../lib/chartOptions'
import { modeColorFor } from '../../lib/categorizer'
import ChartCard from './ChartCard'

export default function ModeChart({ rows }) {
  const { textColor } = useChartColors()

  const { modes, values } = useMemo(() => {
    const byMode = {}
    rows.filter((t) => t.withdrawal > 0).forEach((t) => {
      byMode[t.paymentMode] = (byMode[t.paymentMode] || 0) + t.withdrawal
    })
    const modes = Object.keys(byMode).sort((a, b) => byMode[b] - byMode[a])
    return { modes, values: modes.map((m) => byMode[m]) }
  }, [rows])

  const data = {
    labels: modes,
    datasets: [{ data: values, backgroundColor: modes.map(modeColorFor), borderColor: '#141020', borderWidth: 2, hoverOffset: 6 }],
  }

  return (
    <ChartCard title="Payment Mode" badge="Expenses" isEmpty={modes.length === 0}>
      <Doughnut data={data} options={baseDoughnutOptions({ textColor })} />
    </ChartCard>
  )
}
