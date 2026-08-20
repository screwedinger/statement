import { TrendUp, TrendDown, PiggyBank, CreditCard, ListIcon, BarChartIcon, Target, AlertTriangle } from './icons/Icons'
import { fmtCurrency } from '../lib/format'

export default function KpiCards({ kpis, outlierCount, outlierAmount }) {
  const netColor = kpis.net >= 0 ? 'var(--pos)' : 'var(--neg)'

  return (
    <>
      <p className="section-label mb-2">Overview</p>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-4">
        <div className="glass kpi-card rounded-2xl p-4 sm:p-5 card-hover" style={{ '--kpi-color': 'var(--pos)' }}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-2)' }}>
              Total Income
            </span>
            <TrendUp className="icon" style={{ color: 'var(--pos)' }} />
          </div>
          <p className="num text-lg sm:text-2xl font-bold" style={{ color: 'var(--pos)' }}>
            {fmtCurrency(kpis.income)}
          </p>
        </div>

        <div className="glass kpi-card rounded-2xl p-4 sm:p-5 card-hover" style={{ '--kpi-color': 'var(--neg)' }}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-2)' }}>
              Total Expenses
            </span>
            <TrendDown className="icon" style={{ color: 'var(--neg)' }} />
          </div>
          <p className="num text-lg sm:text-2xl font-bold" style={{ color: 'var(--neg)' }}>
            {fmtCurrency(kpis.expense)}
          </p>
        </div>

        <div className="glass kpi-card rounded-2xl p-4 sm:p-5 card-hover" style={{ '--kpi-color': 'var(--accent-c)' }}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-2)' }}>
              Net Savings
            </span>
            <PiggyBank className="icon" style={{ color: 'var(--accent-c)' }} />
          </div>
          <p className="num text-lg sm:text-2xl font-bold" style={{ color: netColor }}>
            {fmtCurrency(kpis.net)}
          </p>
        </div>

        <div className="glass kpi-card rounded-2xl p-4 sm:p-5 card-hover" style={{ '--kpi-color': 'var(--accent-a)' }}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-2)' }}>
              Current Balance
            </span>
            <CreditCard className="icon" style={{ color: 'var(--accent-a)' }} />
          </div>
          <p className="num text-lg sm:text-2xl font-bold">{fmtCurrency(kpis.balance)}</p>
        </div>
      </div>

      <p className="section-label mb-2">Spending Patterns</p>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
        <div className="glass kpi-card rounded-2xl p-4 sm:p-5 card-hover" style={{ '--kpi-color': 'var(--accent-b)' }}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-2)' }}>
              Transactions
            </span>
            <ListIcon className="icon" style={{ color: 'var(--accent-b)' }} />
          </div>
          <p className="num text-lg sm:text-2xl font-bold">{kpis.count.toLocaleString('en-IN')}</p>
        </div>

        <div className="glass kpi-card rounded-2xl p-4 sm:p-5 card-hover" style={{ '--kpi-color': 'var(--warn)' }}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-2)' }}>
              Avg Monthly Spend
            </span>
            <BarChartIcon className="icon" style={{ color: 'var(--warn)' }} />
          </div>
          <p className="num text-lg sm:text-2xl font-bold">{fmtCurrency(kpis.avgMonthly)}</p>
          <p className="text-[10px] mt-0.5" style={{ color: 'var(--text-2)' }}>
            mean across months
          </p>
        </div>

        <div className="glass kpi-card rounded-2xl p-4 sm:p-5 card-hover" style={{ '--kpi-color': 'var(--accent-c)' }}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-2)' }}>
              Typical Month
            </span>
            <Target className="icon" style={{ color: 'var(--accent-c)' }} />
          </div>
          <p className="num text-lg sm:text-2xl font-bold">{fmtCurrency(kpis.medianMonthly)}</p>
          <p className="text-[10px] mt-0.5" style={{ color: 'var(--text-2)' }}>
            median across months
          </p>
        </div>

        <div className="glass kpi-card rounded-2xl p-4 sm:p-5 card-hover" style={{ '--kpi-color': 'var(--danger)' }}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-2)' }}>
              Outliers Flagged
            </span>
            <AlertTriangle className="icon" style={{ color: 'var(--danger)' }} />
          </div>
          <p className="num text-lg sm:text-2xl font-bold" style={{ color: 'var(--danger)' }}>
            {outlierCount.toLocaleString('en-IN')}
          </p>
          <p className="text-[10px] mt-0.5" style={{ color: 'var(--text-2)' }}>
            {fmtCurrency(outlierAmount)} total
          </p>
        </div>
      </div>
    </>
  )
}
