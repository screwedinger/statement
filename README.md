# Statement Analyzer — ICICI Bank

A React + Vite dashboard for analyzing ICICI Bank Excel and CSV statement exports. Everything runs
client-side in the browser — no data is ever uploaded anywhere.

## Features
- Drag-and-drop (or browse) Excel (.xls/.xlsx) and CSV upload with automatic header detection
- 19-category transaction classification (Groceries, Food, Rent, EMI, Investments, etc.)
- Payment mode breakdown (UPI / NEFT / IMPS / RTGS / ATM / Card)
- IQR-based outlier detection with adjustable sensitivity
- KPI cards: income, expenses, net savings, balance, monthly averages
- 8 interactive Chart.js charts: monthly income/expense, payment mode split,
  balance trend, category breakdown (click a slice to filter), category trends
  over time, spend-by-weekday, outlier scatter plot, top merchants
- Full-text search, date range, category & payment-mode chip filters
- Sortable, filterable transactions table
- CSV export of the currently filtered view
- Data persists locally (localStorage) between sessions

## Getting started

```bash
npm install
npm run dev       # start local dev server
npm run build      # production build -> dist/
npm run preview    # preview the production build locally
```

## Project structure

```
src/
  lib/                  Pure logic — no React, fully unit-testable
    parser.js            CSV column detection & row parsing
    categorizer.js        Category rules, merchant/payment-mode extraction
    stats.js              mean / median / quartile / IQR outlier bound
    storage.js             localStorage persistence
    format.js               currency formatting helpers
    chartSetup.js             Chart.js controller/element registration
    chartOptions.js            shared chart option builders
    useChartColors.js           theme color hook for charts

  components/
    Header.jsx, UploadView.jsx, ErrorBanner.jsx, LoadingOverlay.jsx
    FilterBar.jsx, ChipFilters.jsx, OutlierControls.jsx
    KpiCards.jsx, LargestTransactions.jsx, TransactionsTable.jsx
    Dashboard.jsx          composes the whole dashboard view
    charts/                one component per chart (Monthly, Mode, Balance,
                            Category, CategoryTrend, Weekday, Outlier, Merchant)
    icons/Icons.jsx          shared SVG icon set

  App.jsx                top-level state: transactions, filters, sorting, view switching
  index.css               design system (glass panels, gradients, chips, toggle switch…)
```

## Statement formats

Expects an ICICI Bank internet-banking / iMobile export with columns for date, remarks/narration,
withdrawal amount, deposit amount, and balance — in any order, any casing. Column names are
matched with fuzzy hints, so exports with slightly different headers still work.


Original ICICI Detailed Statement Excel files can be imported directly. The importer scans worksheets for the transaction header, ignores metadata above it and non-transaction rows below it, and uses Transaction Date in preference to Value Date. Both legacy XLS and XLSX are supported. CSV behavior is unchanged.
