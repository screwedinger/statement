import { parseDate, calendarDate } from './parser.js'
import { TAXONOMY, suggestLifestyle } from './lifestyle.js'

export const TYPES = ['Unclassified','Income','Spending','Investment','Internal transfer','Debt repayment','Refund','Cash withdrawal']
export const CATEGORIES = Object.keys(TAXONOMY)
const KEY = 'statement_workspace_v1'
const OLD = 'sa_transactions_v3'
export const emptyWorkspace = () => ({version:1, accounts:[], statements:[], rows:[], rules:{}, categories:CATEGORIES, views:[]})
const validDate = r => calendarDate(parseDate(r.dateStr))
export function loadWorkspace() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return validateBackup(JSON.parse(raw))
    const legacy = JSON.parse(localStorage.getItem(OLD) || '[]')
    if (legacy.length) {
      const rows = legacy.map((r,i) => {
        const d = r.date ? new Date(r.date) : parseDate(r.dateStr)
        return {...r, id:'legacy-'+i, dateStr:d && Number.isFinite(d.getTime()) ? calendarDate(d) : null, accountId:'legacy', statementId:'legacy', order:i, type:'Unclassified', tags:[]}
      }).filter(r=>validDate(r))
      return {...emptyWorkspace(), accounts:[{id:'legacy',name:'Previous import'}], statements:[{id:'legacy',accountId:'legacy',name:'Previous import',count:rows.length,warnings:['Original statement ordering and dates may need verification. Re-import original file to confirm.']}], rows}
    }
  } catch (e) { console.warn('Workspace recovery failed',e) }
  return emptyWorkspace()
}
export function saveWorkspace(data) { localStorage.setItem(KEY, JSON.stringify(data)) }
export function clearLegacy() { localStorage.removeItem(OLD) }
export function validateBackup(data) {
  if (!data || data.version !== 1 || !['accounts','statements','rows','categories','views'].every(k=>Array.isArray(data[k])) || !data.rules || typeof data.rules !== 'object') throw Error('Invalid workspace backup.')
  const ids=new Set(data.accounts.map(a=>a.id))
  if (data.rows.some(r=>!r.id || !ids.has(r.accountId) || !validDate(r) || ![r.withdrawal,r.deposit,r.balance].every(Number.isFinite) || typeof r.remarks !== 'string' || typeof r.merchant !== 'string' || !TYPES.includes(r.type))) throw Error('Backup contains invalid transaction data.')
  return data
}
export function amount(rows,key) { return rows.reduce((s,r)=>s+Math.round(r[key]*100),0)/100 }
const delta = r=>Math.round((r.deposit-r.withdrawal)*100)
const matches = (a,b)=>Math.abs(Math.round(b.balance*100)-Math.round(a.balance*100)-delta(b))<=1
export function orderStatement(rows) {
  const forward=rows.slice(), reverse=rows.slice().reverse()
  const score = list=>list.slice(1).reduce((s,r,i)=>s+(matches(list[i],r)?1:0),0)
  const chronological = list=>list.every((r,i)=>!i || list[i-1].dateStr<=r.dateStr)
  const ordered=chronological(forward)&&!chronological(reverse)?forward:chronological(reverse)&&!chronological(forward)?reverse:score(reverse)>score(forward)?reverse:forward
  return {rows:ordered, breaks:ordered.slice(1).filter((r,i)=>!matches(ordered[i],r)).length, ambiguous:rows.length>1 && score(forward)===score(reverse) && chronological(forward)===chronological(reverse)}
}
export function merchantKey(r) { return r.merchant === 'Unidentified beneficiary' || r.merchant === 'Unknown' ? '' : r.merchant.trim().toLowerCase() }
export function suggestedType(r) {
  // Rules are suggestions only; user confirmation determines financial classification.
  if (r.category==='Salary' && r.deposit) return 'Income'
  if (r.category==='Investments' && r.withdrawal) return 'Investment'
  if (r.category==='EMI' && r.withdrawal) return 'Debt repayment'
  if (r.category==='Refunds' && r.deposit) return 'Refund'
  if (r.category==='ATM' && r.withdrawal) return 'Cash withdrawal'
  if (['Food','Groceries','Shopping','Travel','Fuel','Entertainment','Bills','Education','Health','Rent','Fees','Insurance','Food & dining','Snacks & drinks','Sports & recreation','Social & outings','Transportation','Hostel & living','Personal care','Technology','Trips & travel','Gifts','Bills & charges'].includes(r.category) && r.withdrawal) return 'Spending'
  return 'Unclassified'
}
const fingerprint = r=>JSON.stringify([r.dateStr,r.remarks,r.withdrawal,r.deposit,r.balance])
export function addStatement(data, parsed, name, accountId, newName, mergeDuplicates=true) {
  if (!parsed.transactions.length) throw Error(parsed.errors.join(' ') || 'No transactions found.')
  const account = accountId ? data.accounts.find(a=>a.id===accountId) : {id:crypto.randomUUID(),name:newName.trim()}
  if (!account?.name) throw Error('Choose an account or enter a new account name.')
  const id=crypto.randomUUID()
  const prepared=parsed.transactions.map(r=>({...r,...suggestLifestyle(r),dateStr:calendarDate(r.date),type:'Unclassified',pattern:'Unspecified',necessity:'Unspecified',context:'Unspecified',tags:[]}))
  const ordered=orderStatement(prepared)
  const counts=new Map()
  for(const r of data.rows.filter(r=>r.accountId===account.id)) counts.set(fingerprint(r),(counts.get(fingerprint(r))||0)+1)
  const seen=new Map()
  const incoming=ordered.rows.flatMap((r,i)=>{
    const key=fingerprint(r), n=(seen.get(key)||0)+1;seen.set(key,n)
    if(mergeDuplicates && n<=(counts.get(key)||0)) return []
    const ruleKey=merchantKey(r), rule=ruleKey && Object.hasOwn(data.rules,ruleKey)?data.rules[ruleKey]:null
    return [{...r,...(rule||{}),id:crypto.randomUUID(),accountId:account.id,statementId:id,order:i}]
  })
  const warnings=[...parsed.errors]
  if(ordered.breaks) warnings.push(ordered.breaks+' running balance mismatch(es); check the original statement.')
  if(ordered.ambiguous) warnings.push('Same-day ordering could not be uniquely confirmed.')
  const first=ordered.rows[0], last=ordered.rows.at(-1)
  const statement={id,accountId:account.id,name,importedAt:new Date().toISOString(),count:prepared.length,added:incoming.length,duplicates:prepared.length-incoming.length,warnings,start:first.dateStr,end:last.dateStr,closing:last.balance,opening:Math.round((first.balance-first.deposit+first.withdrawal)*100)/100, moneyIn:amount(prepared,'deposit'),moneyOut:amount(prepared,'withdrawal')}
  return {...data,accounts:accountId?data.accounts:[...data.accounts,account],statements:[...data.statements,statement],rows:[...data.rows,...incoming]}
}
export function balances(data, end='') {
  return data.accounts.map(a=>{
    const reports=data.statements.filter(s=>s.accountId===a.id && s.end && (!end || s.end<=end)).sort((a,b)=>b.end.localeCompare(a.end))
    const report=reports[0]
    const candidates=data.rows.filter(r=>r.accountId===a.id && (!end || r.dateStr<=end)).sort((a,b)=>b.dateStr.localeCompare(a.dateStr)||b.order-a.order)
    const latest=candidates[0]
    const value=report && (!latest || report.end>=latest.dateStr) ? report.closing : latest?.balance
    return {...a,balance:value??null,date:report && (!latest || report.end>=latest.dateStr)?report.end:latest?.dateStr}
  })
}
export function merchantGroups(rows) {
  const groups=new Map()
  for(const r of rows){
    const key=merchantKey(r)
    if(!key) continue
    const g=groups.get(key)||{key,name:r.merchant,rows:[],moneyOut:0,moneyIn:0}
    g.rows.push(r);g.moneyOut+=r.withdrawal;g.moneyIn+=r.deposit;groups.set(key,g)
  }
  return [...groups.values()].sort((a,b)=>b.moneyOut-a.moneyOut)
}
export function recurringGroups(rows) {
  return merchantGroups(rows).flatMap(g=>{
    const payments=g.rows.filter(r=>r.withdrawal>0).sort((a,b)=>a.dateStr.localeCompare(b.dateStr))
    if(payments.length<3)return []
    const intervals=payments.slice(1).map((r,i)=>(Date.parse(r.dateStr)-Date.parse(payments[i].dateStr))/86400000)
    const avg=intervals.reduce((s,n)=>s+n,0)/intervals.length
    if(avg<5||!intervals.every(n=>Math.abs(n-avg)<=Math.max(3,avg*.25)))return []
    return [{...g,rows:payments,interval:Math.round(avg),last:payments.at(-1).dateStr}]
  })
}
export function transactionDetails(r) {
  const parts=r.remarks.split('/').map(s=>s.trim())
  return {reference:parts.filter(p=>/^\d{6,}$/.test(p)).join(', ')||'Not identified',upi:parts.find(p=>p.includes('@'))||'Not identified',mandate:/^(ACH|NACH|ECS)$/i.test(parts[0])?parts[2]||'Not identified':'Not applicable'}
}
