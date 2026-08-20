import { colorFor } from '../lib/categorizer'
import { formatDate } from '../lib/parser'
import { fmtCurrency } from '../lib/format'

const COLUMNS = [
  { key: 'date', label: 'Date', sortable: true },
  { key: 'remarks', label: 'Remarks', sortable: false },
  { key: 'category', label: 'Category', sortable: false },
  { key: 'mode', label: 'Mode', sortable: false },
  { key: 'withdrawal', label: 'Withdrawal', sortable: true, align: 'right' },
  { key: 'deposit', label: 'Deposit', sortable: true, align: 'right' },
  { key: 'balance', label: 'Balance', sortable: true, align: 'right' },
]

export default function TransactionsTable({ rows, outlierIds, sortState, onSort }) {
  return (
    <div className="glass rounded-2xl overflow-hidden card-hover">
      <div className="flex items-center justify-between p-5 pb-3">
        <h3 className="font-semibold text-sm font-display">Transactions</h3>
        <span className="text-xs" style={{ color: 'var(--text-2)' }}>
          {rows.length.toLocaleString('en-IN')} rows
        </span>
      </div>
      <div className="overflow-auto max-h-[520px] px-2 pb-2">
        <table className="w-full text-xs sm:text-[13px]">
          <thead>
            <tr className="text-left" style={{ color: 'var(--text-2)' }}>
              {COLUMNS.map((col) => (
                <th
                  key={col.key}
                  className={`px-3 py-2.5 font-semibold ${col.sortable ? 'sort-btn' : ''} ${col.align === 'right' ? 'text-right' : ''}`}
                  onClick={col.sortable ? () => onSort(col.key) : undefined}
                >
                  {col.label}
                  {col.sortable ? (sortState.key === col.key ? (sortState.dir === 'asc' ? ' ↑' : ' ↓') : ' ↕') : ''}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((t) => {
              const isOutlier = outlierIds.has(t.id)
              return (
                <tr key={t.id} className={isOutlier ? 'is-outlier' : ''} style={{ borderBottom: '1px solid var(--border-soft)' }}>
                  <td className="num px-3 py-2.5 whitespace-nowrap" style={{ color: 'var(--text-1)' }}>
                    {formatDate(t.date)}
                  </td>
                  <td className="px-3 py-2.5 max-w-[280px] truncate" title={t.remarks}>
                    {t.remarks}
                    {isOutlier && (
                      <span
                        className="text-[9px] font-bold px-1 py-0.5 rounded ml-1"
                        style={{ background: 'rgba(220,38,38,0.18)', color: 'var(--danger)' }}
                      >
                        OUT
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-2.5 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-medium">
                      <span className="cat-dot" style={{ background: colorFor(t.category) }} />
                      {t.category}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 whitespace-nowrap text-[11px]" style={{ color: 'var(--text-1)' }}>
                    {t.paymentMode}
                  </td>
                  <td className="num px-3 py-2.5 text-right whitespace-nowrap" style={{ color: t.withdrawal ? 'var(--neg)' : 'var(--text-2)' }}>
                    {t.withdrawal ? fmtCurrency(t.withdrawal) : '—'}
                  </td>
                  <td className="num px-3 py-2.5 text-right whitespace-nowrap" style={{ color: t.deposit ? 'var(--pos)' : 'var(--text-2)' }}>
                    {t.deposit ? fmtCurrency(t.deposit) : '—'}
                  </td>
                  <td className="num px-3 py-2.5 text-right whitespace-nowrap font-medium">{fmtCurrency(t.balance)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {rows.length === 0 && (
          <div className="text-center py-16">
            <p className="text-sm" style={{ color: 'var(--text-2)' }}>
              No transactions match your filters.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
