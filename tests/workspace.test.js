import test from 'node:test'
import assert from 'node:assert/strict'
import {parseDate,parseAmount,calendarDate,parseCsv} from '../src/lib/parser.js'
import {orderStatement,balances,emptyWorkspace,addStatement,amount,recurringGroups} from '../src/lib/workspace.js'
import {extractPaymentMode,extractMerchant} from '../src/lib/categorizer.js'
test('calendar dates round trip; impossible dates rejected',()=>{assert.equal(calendarDate(parseDate('01/12/2026')),'2026-12-01');assert.equal(parseDate('31/02/2026'),null);assert.equal(calendarDate(parseDate('2026-12-01')),'2026-12-01')})
test('strict monetary parsing',()=>{assert.equal(parseAmount('₹1,25,000.50'),125000.5);assert.ok(Number.isNaN(parseAmount('500abc')));assert.equal(parseAmount(''),0)})
test('ACH does not imply a known merchant',()=>{assert.equal(extractPaymentMode('ACH/FIN INDIAN CLEARING/ABC/123'),'ACH/NACH');assert.equal(extractMerchant('ACH/FIN INDIAN CLEARING/ABC/123'),'Unidentified beneficiary')})
const sample='Transaction Date,Transaction Remarks,Withdrawal Amount,Deposit Amount,Balance\n01/12/2026,UPI/Example,25,0,975\n01/12/2026,UPI/Example,0,50,1025'
test('reconciliation and deduplication',()=>{const parsed=parseCsv(sample);assert.equal(parsed.transactions.length,2);const first=addStatement(emptyWorkspace(),parsed,'one.csv','','Test');assert.equal(first.statements[0].warnings.length,0);assert.equal(balances(first)[0].balance,1025);const second=addStatement(first,parsed,'two.csv',first.accounts[0].id,'');assert.equal(second.rows.length,2);assert.equal(second.statements[1].duplicates,2);assert.equal(amount(second.rows,'withdrawal'),25)})
test('same day reverse statement is reconciled',()=>{const rows=[{dateStr:'2026-12-01',balance:1025,deposit:50,withdrawal:0},{dateStr:'2026-12-01',balance:975,deposit:0,withdrawal:25}];const result=orderStatement(rows);assert.equal(result.rows.at(-1).balance,1025);assert.equal(result.breaks,0)})
test('invalid amount rejects import',()=>{assert.equal(parseCsv(sample.replace(',25,0,975',',bad,0,975')).transactions.length,0)})
test('recurrence requires three regular identifiable payments',()=>{const rows=['2026-01-01','2026-02-01','2026-03-01'].map(dateStr=>({dateStr,merchant:'Example',withdrawal:50,deposit:0}));assert.equal(recurringGroups(rows).length,1)})
