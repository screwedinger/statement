import * as XLSX from 'xlsx'
import Papa from 'papaparse'
import { parseCsv, parseDate } from './parser.js'

const normalize = (value) => String(value ?? '').trim().toLowerCase().replace(/\s+/g, ' ')
const fields = {
  date: [/^transaction date$/, /^txn date$/, /^value date$/, /^date$/],
  remarks: [/^transaction remarks$/, /^remarks$/, /^narration$/, /^particulars$/, /^description$/],
  withdrawal: [/^(withdrawal|debit)( amount| amt)?(?:\s*\(inr\))?$/],
  deposit: [/^(deposit|credit)( amount| amt)?(?:\s*\(inr\))?$/],
  balance: [/^(closing )?balance(?: amount)?(?:\s*\(inr\))?$/],
}

function headerMap(row) {
  const cells = row.map(normalize)
  return Object.fromEntries(Object.entries(fields).map(([key, patterns]) => {
    const indices = patterns.map((pattern) => cells.findIndex((cell) => pattern.test(cell)))
    return [key, indices.find((index) => index >= 0) ?? -1]
  }))
}

function dateText(value, date1904) {
  if (typeof value === 'number') {
    const d = XLSX.SSF.parse_date_code(value, { date1904 })
    return d ? `${d.d}/${d.m}/${d.y}` : ''
  }
  const text = String(value ?? '').trim()
  const iso = text.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  return iso ? `${iso[3]}/${iso[2]}/${iso[1]}` : text
}

export function parseExcel(buffer) {
  const workbook = XLSX.read(buffer, { type: 'array', cellHTML: false, cellFormula: false, cellDates: false })
  const date1904 = !!workbook.Workbook?.WBProps?.date1904
  const tables = []
  for (const name of workbook.SheetNames) {
    const rows = XLSX.utils.sheet_to_json(workbook.Sheets[name], { header: 1, raw: true, defval: '', blankrows: false })
    const index = rows.findIndex((row) => Object.values(headerMap(row)).every((i) => i >= 0))
    if (index < 0) continue
    const map = headerMap(rows[index])
    const records = []
    let skipped = 0
    for (const row of rows.slice(index + 1)) {
      const date = dateText(row[map.date], date1904)
      const remarks = row[map.remarks]
      const amounts = [row[map.withdrawal], row[map.deposit], row[map.balance]]
      if (!parseDate(date) || !amounts.some((v) => String(v ?? '').trim() !== '')) {
        if (amounts.some((v) => String(v ?? '').trim() !== '') && String(row[map.date] ?? '').trim()) {
          return { transactions: [], columnMap: {}, errors: ['Invalid date or missing amounts in Excel transaction table.'] }
        }
        if (row.some((v) => String(v ?? '').trim() !== '')) skipped++
        continue
      }
      records.push([date, remarks, ...amounts])
    }
    if (records.length) tables.push({ records, skipped, name })
  }
  if (tables.length !== 1) {
    return { transactions: [], columnMap: {}, errors: [tables.length ? 'Multiple transaction worksheets detected. Please upload a workbook containing one statement table.' : 'No ICICI transaction table found. Expected date, remarks, withdrawal, deposit and balance columns.'] }
  }
  const { records, skipped } = tables[0]
  const parsed = parseCsv(Papa.unparse([['Transaction Date', 'Transaction Remarks', 'Withdrawal Amount', 'Deposit Amount', 'Balance'], ...records]))
  if (skipped) parsed.errors.push(`Ignored ${skipped} non-transaction or invalid-date row(s) below the Excel header.`)
  return parsed
}
