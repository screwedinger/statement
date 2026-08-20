import { Search, Undo, Download } from './icons/Icons'

export default function FilterBar({ search, setSearch, dateFrom, setDateFrom, dateTo, setDateTo, onReset, onExport }) {
  return (
    <div className="glass rounded-2xl p-3 sm:p-4 mb-3 flex flex-wrap items-center gap-2.5 fade-in">
      <div className="relative flex-1 min-w-[180px]">
        <Search className="icon absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-2)' }} />
        <input
          type="text"
          placeholder="Search remarks, merchant..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-3 py-2.5 rounded-xl text-sm"
        />
      </div>
      <label className="text-xs" style={{ color: 'var(--text-2)' }}>
        From
      </label>
      <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="px-3 py-2.5 rounded-xl text-sm" />
      <label className="text-xs" style={{ color: 'var(--text-2)' }}>
        To
      </label>
      <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="px-3 py-2.5 rounded-xl text-sm" />
      <button type="button" onClick={onReset} className="btn-ghost px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5">
        <Undo className="icon" />
        Reset all
      </button>
      <button type="button" onClick={onExport} className="btn-primary px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5">
        <Download className="icon" />
        Export CSV
      </button>
    </div>
  )
}
