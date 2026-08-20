import FilterBar from './FilterBar'
import ChipFilters from './ChipFilters'
import OutlierControls from './OutlierControls'
import KpiCards from './KpiCards'
import MonthlyChart from './charts/MonthlyChart'
import ModeChart from './charts/ModeChart'
import BalanceChart from './charts/BalanceChart'
import CategoryChart from './charts/CategoryChart'
import CategoryTrendChart from './charts/CategoryTrendChart'
import WeekdayChart from './charts/WeekdayChart'
import OutlierChart from './charts/OutlierChart'
import MerchantChart from './charts/MerchantChart'
import LargestTransactions from './LargestTransactions'
import TransactionsTable from './TransactionsTable'

export default function Dashboard({
  filters,
  visibleRows,
  effectiveRows,
  categories,
  modes,
  outlierIds,
  kpis,
  outlierCount,
  outlierAmount,
  sortState,
  onSort,
  onExport,
}) {
  return (
    <section className="fade-in">
      <FilterBar
        search={filters.search}
        setSearch={filters.setSearch}
        dateFrom={filters.dateFrom}
        setDateFrom={filters.setDateFrom}
        dateTo={filters.dateTo}
        setDateTo={filters.setDateTo}
        onReset={filters.onResetAll}
        onExport={onExport}
      />

      <ChipFilters
        categories={categories}
        modes={modes}
        activeCategories={filters.categories}
        activeModes={filters.modes}
        onToggleCategory={filters.onToggleCategory}
        onToggleMode={filters.onToggleMode}
      />

      <OutlierControls
        excludeOutliers={filters.excludeOutliers}
        setExcludeOutliers={filters.setExcludeOutliers}
        sensitivity={filters.sensitivity}
        setSensitivity={filters.setSensitivity}
        summary={filters.outlierSummary}
      />

      <KpiCards kpis={kpis} outlierCount={outlierCount} outlierAmount={outlierAmount} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        <MonthlyChart rows={effectiveRows} />
        <ModeChart rows={effectiveRows} />
      </div>

      <div className="grid grid-cols-1 mb-4">
        <BalanceChart rows={effectiveRows} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        <CategoryChart rows={effectiveRows} onCategoryClick={filters.onToggleCategory} />
        <CategoryTrendChart rows={effectiveRows} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        <WeekdayChart rows={effectiveRows} />
        <OutlierChart rows={visibleRows} outlierIds={outlierIds} />
      </div>

      <div className="grid grid-cols-1 mb-4">
        <MerchantChart rows={effectiveRows} />
      </div>

      <LargestTransactions rows={visibleRows} outlierIds={outlierIds} />

      <TransactionsTable rows={visibleRows} outlierIds={outlierIds} sortState={sortState} onSort={onSort} />
    </section>
  )
}
