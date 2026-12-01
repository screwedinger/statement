import { useCallback, useMemo, useState } from 'react'
import Header from './components/Header'
import UploadView from './components/UploadView'
import Dashboard from './components/Dashboard'
import LoadingOverlay from './components/LoadingOverlay'
import { parseCsv, buildTransaction, formatDate } from './lib/parser'
import * as Storage from './lib/storage'
import * as Stats from './lib/stats'
import { fmtCurrency } from './lib/format'

/** Restore any previously-saved transactions once, synchronously, before first paint. */
function restoreSavedTransactions() {
  try {
    const saved = Storage.load()
    if (saved && saved.length) {
      return saved.map((t) =>
        buildTransaction(t.id, t.dateStr ? new Date(t.dateStr) : null, t.remarks, t.withdrawal, t.deposit, t.balance),
      )
    }
  } catch (e) {
    console.warn('Could not restore saved data', e)
  }
  return []
}

export default function App() {
  const [transactions, setTransactions] = useState(restoreSavedTransactions)
  const [hasLoadedOnce, setHasLoadedOnce] = useState(() => transactions.length > 0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null) // { messages, soft }

  // Filters
  const [search, setSearch] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [activeCategories, setActiveCategories] = useState(new Set())
  const [activeModes, setActiveModes] = useState(new Set())
  const [excludeOutliers, setExcludeOutliers] = useState(false)
  const [sensitivity, setSensitivity] = useState('1.5')

  // Sorting
  const [sortState, setSortState] = useState({ key: 'date', dir: 'desc' })

  /* ---------- File handling ---------- */
  const handleFile = useCallback((file) => {
    setError(null)
    const name = (file.name || '').toLowerCase()
    const isExcel = /\.xlsx?$/.test(name)
    if (!name.endsWith('.csv') && !isExcel) {
      setError({ messages: ['Please upload a .csv, .xls or .xlsx file exported from ICICI internet banking.'] })
      return
    }
    setLoading(true)
    const reader = new FileReader()
    reader.onload = (e) => {
      setTimeout(async () => {
        try {
          const parsed = isExcel
            ? await (await import('./lib/excel')).parseExcel(e.target.result)
            : parseCsv(e.target.result)
          const { transactions: parsedTxns, errors } = parsed
          if (parsedTxns.length === 0) {
            setLoading(false)
            setError({ messages: errors.length ? errors : ['No valid transactions were found in this file.'] })
            return
          }
          if (errors.length) setError({ messages: errors, soft: true })
          Storage.save(parsedTxns)
          setTransactions(parsedTxns)
          setHasLoadedOnce(true)
          // Reset filters for the new dataset
          setSearch('')
          setDateFrom('')
          setDateTo('')
          setActiveCategories(new Set())
          setActiveModes(new Set())
          setExcludeOutliers(false)
          setSensitivity('1.5')
          setLoading(false)
        } catch (err) {
          console.error(err)
          setLoading(false)
          setError({ messages: ['Something went wrong while parsing this file: ' + err.message] })
        }
      }, 200)
    }
    reader.onerror = () => {
      setLoading(false)
      setError({ messages: ['Could not read the selected file.'] })
    }
    if (isExcel) reader.readAsArrayBuffer(file)
    else reader.readAsText(file)
  }, [])

  const handleNewUpload = useCallback(() => {
    setHasLoadedOnce(false)
    setError(null)
  }, [])

  const handleClearData = useCallback(() => {
    Storage.clear()
    setTransactions([])
    setHasLoadedOnce(false)
    setError(null)
  }, [])

  const handleResetFilters = useCallback(() => {
    setSearch('')
    setDateFrom('')
    setDateTo('')
    setActiveCategories(new Set())
    setActiveModes(new Set())
    setExcludeOutliers(false)
    setSensitivity('1.5')
  }, [])

  const toggleCategory = useCallback((cat) => {
    setActiveCategories((prev) => {
      const next = new Set(prev)
      if (next.has(cat)) next.delete(cat)
      else next.add(cat)
      return next
    })
  }, [])

  const toggleMode = useCallback((mode) => {
    setActiveModes((prev) => {
      const next = new Set(prev)
      if (next.has(mode)) next.delete(mode)
      else next.add(mode)
      return next
    })
  }, [])

  const handleSort = useCallback((key) => {
    setSortState((prev) => {
      if (prev.key === key) return { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' }
      return { key, dir: 'desc' }
    })
  }, [])

  /* ---------- Derived data ---------- */
  const categories = useMemo(() => Array.from(new Set(transactions.map((t) => t.category))).sort(), [transactions])
  const modes = useMemo(() => Array.from(new Set(transactions.map((t) => t.paymentMode))).sort(), [transactions])

  const filtered = useMemo(() => {
    const searchLower = search.trim().toLowerCase()
    const from = dateFrom ? new Date(dateFrom) : null
    const to = dateTo ? new Date(dateTo) : null

    return transactions.filter((t) => {
      if (searchLower && !t.remarks.toLowerCase().includes(searchLower) && !t.merchant.toLowerCase().includes(searchLower)) return false
      if (from && (!t.date || t.date < from)) return false
      if (to && (!t.date || t.date > new Date(to.getTime() + 86399999))) return false
      if (activeCategories.size > 0 && !activeCategories.has(t.category)) return false
      if (activeModes.size > 0 && !activeModes.has(t.paymentMode)) return false
      return true
    })
  }, [transactions, search, dateFrom, dateTo, activeCategories, activeModes])

  const { outlierBound, outlierIds } = useMemo(() => {
    const multiplier = parseFloat(sensitivity) || 1.5
    const expenseAmounts = filtered.filter((t) => t.withdrawal > 0).map((t) => t.withdrawal)
    const bound = Stats.iqrUpperBound(expenseAmounts, multiplier)
    const ids = new Set(filtered.filter((t) => t.withdrawal > bound).map((t) => t.id))
    return { outlierBound: bound, outlierIds: ids }
  }, [filtered, sensitivity])

  const sortedFiltered = useMemo(() => {
    const { key, dir } = sortState
    const mult = dir === 'asc' ? 1 : -1
    return filtered.slice().sort((a, b) => {
      let av = a[key]
      let bv = b[key]
      if (key === 'date') {
        av = a.date ? a.date.getTime() : 0
        bv = b.date ? b.date.getTime() : 0
      }
      if (av < bv) return -1 * mult
      if (av > bv) return 1 * mult
      return 0
    })
  }, [filtered, sortState])

  /** Rows used for KPI/chart math: excludes flagged outliers if the toggle is on. */
  const effectiveRows = useMemo(() => {
    if (!excludeOutliers) return sortedFiltered
    return sortedFiltered.filter((t) => !outlierIds.has(t.id))
  }, [sortedFiltered, excludeOutliers, outlierIds])

  const kpis = useMemo(() => {
    const rows = effectiveRows
    const income = rows.reduce((s, t) => s + t.deposit, 0)
    const expense = rows.reduce((s, t) => s + t.withdrawal, 0)
    const balanceRows = rows.filter((t) => t.date)
    const currentBalance = balanceRows.length ? balanceRows[balanceRows.length - 1].balance : 0

    const byMonth = {}
    rows.forEach((t) => {
      if (!t.date) return
      const key = t.date.getFullYear() + '-' + String(t.date.getMonth() + 1).padStart(2, '0')
      byMonth[key] = (byMonth[key] || 0) + t.withdrawal
    })
    const monthlyTotals = Object.values(byMonth)

    return {
      income,
      expense,
      net: income - expense,
      balance: currentBalance,
      count: rows.length,
      avgMonthly: Stats.mean(monthlyTotals),
      medianMonthly: Stats.median(monthlyTotals),
    }
  }, [effectiveRows])

  const { outlierCount, outlierAmount } = useMemo(() => {
    const outlierRows = sortedFiltered.filter((t) => outlierIds.has(t.id))
    return { outlierCount: outlierRows.length, outlierAmount: outlierRows.reduce((s, t) => s + t.withdrawal, 0) }
  }, [sortedFiltered, outlierIds])

  const outlierSummary = useMemo(() => {
    const count = outlierIds.size
    if (count === 0) return 'No outliers detected in the current view at this sensitivity.'
    const boundText = isFinite(outlierBound) ? fmtCurrency(outlierBound) : '—'
    return (
      count +
      ' transaction' +
      (count === 1 ? '' : 's') +
      ' above ' +
      boundText +
      ' flagged as outliers, totaling ' +
      fmtCurrency(outlierAmount) +
      (excludeOutliers ? ' — currently excluded from KPIs and charts.' : ' — currently included in KPIs and charts.')
    )
  }, [outlierIds, outlierBound, outlierAmount, excludeOutliers])

  /* ---------- Export ---------- */
  const handleExport = useCallback(() => {
    if (sortedFiltered.length === 0) return
    const header = ['Date', 'Remarks', 'Category', 'Payment Mode', 'Withdrawal', 'Deposit', 'Balance', 'Outlier']
    const rows = sortedFiltered.map((t) => [
      formatDate(t.date),
      t.remarks.replace(/"/g, '""'),
      t.category,
      t.paymentMode,
      t.withdrawal.toFixed(2),
      t.deposit.toFixed(2),
      t.balance.toFixed(2),
      outlierIds.has(t.id) ? 'Yes' : 'No',
    ])
    const csv = [header, ...rows].map((r) => r.map((v) => '"' + v + '"').join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'transactions_filtered_' + new Date().toISOString().slice(0, 10) + '.csv'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }, [sortedFiltered, outlierIds])

  const showDashboard = hasLoadedOnce && transactions.length > 0

  const filterProps = {
    search,
    setSearch,
    dateFrom,
    setDateFrom,
    dateTo,
    setDateTo,
    categories: activeCategories,
    modes: activeModes,
    onToggleCategory: toggleCategory,
    onToggleMode: toggleMode,
    excludeOutliers,
    setExcludeOutliers,
    sensitivity,
    setSensitivity,
    outlierSummary,
    onResetAll: handleResetFilters,
  }

  return (
    <>
      <Header hasData={showDashboard} onNewUpload={handleNewUpload} onClearData={handleClearData} />

      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 sm:py-10">
        {!showDashboard ? (
          <UploadView onFile={handleFile} error={error} />
        ) : (
          <Dashboard
            filters={filterProps}
            visibleRows={sortedFiltered}
            effectiveRows={effectiveRows}
            categories={categories}
            modes={modes}
            outlierIds={outlierIds}
            outlierBound={outlierBound}
            kpis={kpis}
            outlierCount={outlierCount}
            outlierAmount={outlierAmount}
            sortState={sortState}
            onSort={handleSort}
            onExport={handleExport}
          />
        )}
      </main>

      <footer className="max-w-[1440px] mx-auto px-6 py-8 text-center text-[11px]" style={{ color: 'var(--text-2)' }}>
        Parsed entirely in your browser. No data is uploaded anywhere.
      </footer>

      <LoadingOverlay show={loading} />
    </>
  )
}
