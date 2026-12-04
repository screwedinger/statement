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

export function parseAmount(value) {
  const s = String(value ?? '').trim().replace(/[₹,\s]/g, '')
  if (!s || s === '-') return 0
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(s)) return NaN
  const n = Number(s)
  return Number.isFinite(n) ? n : NaN
}

export function parseDate(value) {
  const s = String(value ?? '').trim()
  const m = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{2}|\d{4})$/)
  const iso = s.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (!m && !iso) return null
  const [d, mo, y] = m ? [Number(m[1]), Number(m[2]), Number(m[3]) + (m[3].length === 2 ? 2000 : 0)] : [Number(iso[3]), Number(iso[2]), Number(iso[1])]
  const dt = new Date(y, mo - 1, d)
  return dt.getFullYear() === y && dt.getMonth() === mo - 1 && dt.getDate() === d ? dt : null
}

export function calendarDate(date) {
  return date ? [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-') : null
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
    dateStr: date ? calendarDate(date) : null,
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
  if (missing.length) return { transactions: [], errors: ['Missing required columns: ' + missing.join(', ')], columnMap }
  if (!columnMap.remarks) {
    errors.push('No remarks/narration column detected — categorization and merchant detection will be limited.')
  }

  const transactions = []
  let skipped = 0
  let invalid = 0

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

    if (!date || ![withdrawal, deposit, balance].every(Number.isFinite) || withdrawal < 0 || deposit < 0 || (withdrawal > 0 && deposit > 0)) {
      invalid++
      errors.push('Invalid transaction at CSV row ' + (i + 2) + '. Check date, amounts and balance.')
      return
    }
    transactions.push(buildTransaction(i, date, remarks, withdrawal, deposit, balance))
  })

  if (skipped > 0) {
    errors.push('Skipped ' + skipped + ' row(s) with no usable date, remarks, or amount.')
  }

  if (invalid || result.errors.length) return { transactions: [], errors: [...errors, ...result.errors.slice(0, 10).map(e => e.message)], columnMap }
  // Keep statement order, including the order of transactions on the same day.

  return { transactions, errors, columnMap }
}
