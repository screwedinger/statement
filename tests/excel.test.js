import test from 'node:test'
import assert from 'node:assert/strict'
import * as XLSX from 'xlsx'
import { parseExcel } from '../src/lib/excel.js'

for (const bookType of ['biff8', 'xlsx']) {
  test('imports original ICICI layout: ' + bookType, () => {
    const rows = [
      ['', 'ICICI Bank'], ['', 'DETAILED STATEMENT'], ['', 'Search'],
      ['', 'Account Number', 'synthetic'], ['', 'Transaction Date from', '01/06/2026'],
      ...Array.from({length: 7}, () => ['', 'Metadata']),
      ['', 'S No.', 'Value Date', 'Transaction Date', 'Cheque Number', 'Transaction Remarks', 'Withdrawal\nAmount(INR)', 'Deposit Amount(INR)', 'Balance(INR)'],
      ['', 1, '31/05/2026', '01/06/2026', '', 'UPI/Synthetic', 25, 0, 1000],
      ['', 2, '01/06/2026', 46175, '', 'Synthetic credit', 0, 50, 1050],
      ['', 'Total', '', '', '', '', 25, 50, 1050],
    ]
    const book = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(book, XLSX.utils.aoa_to_sheet(rows), 'Statement')
    const result = parseExcel(XLSX.write(book, { bookType, type: 'array' }))
    assert.equal(result.transactions.length, 2)
    assert.equal(result.transactions[0].withdrawal, 25)
    assert.equal(result.transactions[0].date.getDate(), 1)
    assert.equal(result.transactions[1].deposit, 50)
  })
}
