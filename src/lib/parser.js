import Papa from 'papaparse'
import { categorize, extractMerchant, extractPaymentMode } from './categorizer.js'

const COLUMN_HINTS = {
  date: ['transaction date', 'txn date', 'value date', 'date'],
  remarks: ['transaction remarks', 'remarks', 'narration', 'particulars', 'description', 'details'],
  withdrawal: ['withdrawal amount', 'withdrawal amt', 'withdrawal', 'debit'],
  deposit: ['deposit amount', 'deposit amt', 'deposit', 'credit'],
  balance: ['balance(inr)', 'balance amount', 'closing balance', 'balance'],
}

function detectColumns(headers) {
  const norm = headers.map((h) => (h || '').toString().trim().toLowerCase())
  const map = {}
  for (const field of Object.keys(COLUMN_HINTS)) {
    const hints = COLUMN_HINTS[field]
    let bestIdx = -1
    let bestScore = -1
    norm.forEach((h, idx) => {
      hints.forEach((hint, hintRank) => {
        if (h.includes(hint)) {
          const score = (h === hint ? 1000 : 500) - hintRank
          if (score > bestScore) {
            bestScore = score
            bestIdx = idx
          }
        }
      })
    })
    if (bestIdx > -1) map[field] = headers[bestIdx]
  }
  return map
}

export function parseAmount(str) {
  if (str === undefined || str === null) return 0
  const cleaned = String(str).replace(/[₹,\s]/g, '').trim()
  if (cleaned === '' || cleaned === '-') return 0
  const val = parseFloat(cleaned)
  return isNaN(val) ? 0 : val
}

export function parseDate(str) {
  if (!str) return null
  const s = String(str).trim()
  const m = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})/)
  if (!m) return null
  let [, d, mo, y] = m
  if (y.length === 2) y = '20' + y
  const dt = new Date(parseInt(y, 10), parseInt(mo, 10) - 1, parseInt(d, 10))
  return isNaN(dt.getTime()) ? null : dt
}

export function formatDate(dt) {
  if (!dt) return '—'
  const d = String(dt.getDate()).padStart(2, '0')
  const m = String(dt.getMonth() + 1).padStart(2, '0')
  return `${d}/${m}/${dt.getFullYear()}`
}

/** Build a normalized transaction object from raw fields (used at parse time AND at restore time). */
export function buildTransaction(id, date, remarks, withdrawal, deposit, balance) {
  return {
    id,
    date,
    dateStr: date ? date.toISOString().slice(0, 10) : null,
    remarks: remarks || '(no remarks)',
    withdrawal,
    deposit,
    balance,
    category: categorize(remarks, withdrawal > 0),
    merchant: extractMerchant(remarks),
    paymentMode: extractPaymentMode(remarks),
  }
}

export function parseCsv(csvText) {
  const errors = []
  let result

  try {
    result = Papa.parse(csvText, { header: true, skipEmptyLines: true })
  } catch (e) {
    errors.push('The CSV could not be parsed: ' + e.message)
    return { transactions: [], errors, columnMap: {} }
  }

  if (!result.data || result.data.length === 0) {
    errors.push('The file appears to be empty or could not be read as CSV.')
    return { transactions: [], errors, columnMap: {} }
  }

  const headers = result.meta.fields || Object.keys(result.data[0])
  const columnMap = detectColumns(headers)

  const missing = ['date', 'withdrawal', 'deposit', 'balance'].filter((f) => !columnMap[f])
  if (missing.length) {
    errors.push('Could not confidently detect columns for: ' + missing.join(', ') + '. Results may be incomplete.')
  }
  if (!columnMap.remarks) {
    errors.push('No remarks/narration column detected — categorization and merchant detection will be limited.')
  }

  const transactions = []
  let skipped = 0

  result.data.forEach((row, i) => {
    const dateRaw = columnMap.date ? row[columnMap.date] : null
    const date = parseDate(dateRaw)
    const remarks = columnMap.remarks ? (row[columnMap.remarks] || '').toString().trim() : ''
    const withdrawal = columnMap.withdrawal ? parseAmount(row[columnMap.withdrawal]) : 0
    const deposit = columnMap.deposit ? parseAmount(row[columnMap.deposit]) : 0
    const balance = columnMap.balance ? parseAmount(row[columnMap.balance]) : 0

    if (!date && !remarks && withdrawal === 0 && deposit === 0) {
      skipped++
      return
    }

    transactions.push(buildTransaction(i, date, remarks, withdrawal, deposit, balance))
  })

  if (skipped > 0) {
    errors.push('Skipped ' + skipped + ' row(s) with no usable date, remarks, or amount.')
  }

  transactions.sort((a, b) => (a.date ? a.date.getTime() : 0) - (b.date ? b.date.getTime() : 0))

  return { transactions, errors, columnMap }
}
