import { useMemo } from 'react'
import { colorFor } from '../lib/categorizer'
import { formatDate } from '../lib/parser'
import { fmtCurrency } from '../lib/format'

export default function LargestTransactions({ rows, outlierIds }) {
  const top = useMemo(
    () =>
      rows
        .filter((t) => t.withdrawal > 0)
        .slice()
        .sort((a, b) => b.withdrawal - a.withdrawal)
        .slice(0, 8),
    [rows],
  )

  return (
    <div className="glass rounded-2xl p-5 card-hover mb-6">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-sm font-display">Largest Transactions</h3>
        <span className="text-[10px] px-2 py-0.5 rounded-full" style={{ background: 'var(--panel-strong)', color: 'var(--text-2)' }}>
          What's actually skewing your numbers
        </span>
      </div>
      <div className="divide-y" style={{ borderColor: 'var(--border-soft)' }}>
        {top.length === 0 ? (
          <p className="text-xs py-4" style={{ color: 'var(--text-2)' }}>
            No expense transactions in the current view.
          </p>
        ) : (
          top.map((t) => (
            <div key={t.id} className="flex items-center justify-between gap-3 py-2.5">
              <div className="min-w-0 flex-1">
                <div className="flex items-center flex-wrap">
                  <span className="text-xs font-medium truncate">{t.remarks.slice(0, 60)}</span>
                  {outlierIds.has(t.id) && (
                    <span
                      className="text-[10px] font-bold px-1.5 py-0.5 rounded-full ml-1.5"
                      style={{ background: 'rgba(220,38,38,0.18)', color: 'var(--danger)' }}
                    >
                      OUTLIER
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="cat-dot" style={{ background: colorFor(t.category) }} />
                  <span className="text-[11px]" style={{ color: 'var(--text-2)' }}>
                    {t.category} · {formatDate(t.date)} · {t.paymentMode}
                  </span>
                </div>
              </div>
              <span className="num text-sm font-bold shrink-0" style={{ color: 'var(--neg)' }}>
                {fmtCurrency(t.withdrawal)}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
