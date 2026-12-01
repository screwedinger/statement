# Statement Analyzer

Local-first personal finance workspace for original ICICI XLS/XLSX and CSV statements.

## Run
```sh
npm ci
npm run dev
npm test
npm run build
```

## Workspace
Collapsible navigation, single-page navigation, independent filters, contextual side inspector, transaction inspector, editable categories, confirmed financial classifications, merchant rules, recurring-payment candidates, outliers, statement reconciliation, account separation, duplicate suppression, saved views, backup/restore, undo/redo, themes and responsive layouts.

## Data boundaries
Files are parsed locally. Workspace persistence uses browser localStorage, not encrypted storage. The Settings page can disable persistence. Original statement dates are treated as calendar dates. A reported balance is the latest imported record, not a live balance. Classification is user-confirmed; unclassified withdrawals are excluded from confirmed consumption. Recurrence detection and narration-derived counterparties are heuristic. Duplicate detection matches date, narration, debit, credit and balance within an account; verify overlaps. Backups contain financial data.

Legacy saved transactions are migrated best-effort; reimport original statements to confirm dates and balance order.

## Verification
Synthetic regression tests are included for Excel parsing and workspace logic. Validate against an actual redacted ICICI export before relying on financial reports.
