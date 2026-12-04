import test from 'node:test'
import assert from 'node:assert/strict'
import {treemapLayout,cashFlowParts,comparableMonths,correlation} from '../src/lib/visualAnalytics.js'
test('treemap areas are proportional',()=>{const r=treemapLayout([{name:'A',total:60},{name:'B',total:30},{name:'C',total:10}],0,0,100,100);for(const x of r)assert.ok(Math.abs(x.w*x.h-x.total*100)<1e-8)})
test('cash flow reconciles negative and positive net',()=>{for(const rows of [[{deposit:10,withdrawal:0,type:'Income'},{deposit:0,withdrawal:15,type:'Spending'}],[{deposit:20,withdrawal:5,type:'Unclassified'}]]){const f=cashFlowParts(rows);assert.equal(f.incoming.reduce((s,p)=>s+p.value,0),f.total);assert.equal(f.outgoing.reduce((s,p)=>s+p.value,0),f.total)}})
test('matched month change uses only covered dates',()=>{const r=comparableMonths([{dateStr:'2026-01-01',withdrawal:20,category:'Food'},{dateStr:'2026-01-02',withdrawal:1000,category:'Food'},{dateStr:'2026-02-01',withdrawal:30,category:'Food'}],['2026-01-01','2026-01-02','2026-02-01']);assert.equal(r.cutoff,1);assert.equal(r.before,20);assert.equal(r.after,30);assert.equal(r.changes[0].delta,10)})
