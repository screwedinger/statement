import test from 'node:test'
import assert from 'node:assert/strict'
import {sum,median,groups,periods,weekdays,sizes,balancesByDay} from '../src/lib/analytics.js'
const rows=[{dateStr:'2026-12-01',withdrawal:25.25,deposit:0,category:'Misc',accountId:'a',order:0,balance:100},{dateStr:'2026-12-01',withdrawal:100,deposit:0,category:'Food',accountId:'a',order:1,balance:0},{dateStr:'2026-12-02',withdrawal:0,deposit:200,category:'Salary',accountId:'a',order:2,balance:200}]
test('withdrawal analysis includes unclassified imports',()=>{assert.equal(sum(rows,'withdrawal'),125.25);assert.equal(groups(rows,'category').length,2);assert.equal(periods(rows)[0].in,200);assert.equal(median([25.25,100]),62.625)})
test('frequency and balance series',()=>{assert.equal(weekdays(rows)[1].count,2);assert.equal(sizes(rows)[0].count,1);assert.equal(balancesByDay(rows,'a')[0].value,0)})
