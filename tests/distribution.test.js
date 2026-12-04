import test from 'node:test'
import assert from 'node:assert/strict'
import {describe,histogram,outlierSet,coveredDays,dailyTotals,densityAt} from '../src/lib/distribution.js'
import {suggestLifestyle,analysisBasis,linkedNet} from '../src/lib/lifestyle.js'
test('descriptive statistics and histogram preserve data',()=>{const values=[10,20,30,40,1000],d=describe(values);assert.equal(d.mean,220);assert.equal(d.median,30);assert.equal(d.q1,20);assert.equal(d.q3,40);assert.equal(histogram(values,12).counts.reduce((a,b)=>a+b),5);assert.ok(densityAt(30,values,'normal',10)>0)})
test('category-specific outliers',()=>{const rows=[10,11,12,13,1000].map((withdrawal,id)=>({id,withdrawal,category:'Food'}));assert.deepEqual([...outlierSet(rows)],[4])})
test('covered days intersect account coverage',()=>{const coverage=coveredDays([{accountId:'a',start:'2026-01-01',end:'2026-01-03'},{accountId:'b',start:'2026-01-02',end:'2026-01-04'}],['a','b']);assert.deepEqual(coverage,['2026-01-02','2026-01-03']);assert.deepEqual(dailyTotals([],coverage).map(x=>x.total),[0,0])})
test('student categories and net reimbursement',()=>{assert.equal(suggestLifestyle({remarks:'UPI/POOL CLUB'}).subcategory,'Pool & snooker');assert.equal(analysisBasis([{withdrawal:20,type:'Spending',pattern:'Routine'}],'routine').length,1);assert.equal(linkedNet({id:'a',withdrawal:1000},[{deposit:750,reimbursementFor:'a'}]),250)})
