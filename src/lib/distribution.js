export function quantile(sorted,p){if(!sorted.length)return null;const x=(sorted.length-1)*Math.max(0,Math.min(1,p)),i=Math.floor(x);return sorted[i]+(sorted[Math.min(i+1,sorted.length-1)]-sorted[i])*(x-i)}
export function describe(values){
 const a=values.filter(Number.isFinite).slice().sort((x,y)=>x-y),n=a.length
 if(!n)return null
 const mean=a.reduce((s,v)=>s+v,0)/n,median=quantile(a,.5),variance=a.reduce((s,v)=>s+(v-mean)**2,0)/n,sd=Math.sqrt(variance),q1=quantile(a,.25),q3=quantile(a,.75),iqr=q3-q1,mad=quantile(a.map(v=>Math.abs(v-median)).sort((x,y)=>x-y),.5)
 const k=Math.floor(n*.1),trim=a.slice(k,n-k),winsor=a.map(v=>Math.min(a[n-k-1],Math.max(a[k],v))),freq=new Map()
 for(const v of a)freq.set(v,(freq.get(v)||0)+1)
 const maxFreq=Math.max(...freq.values()),modes=[...freq].filter(x=>x[1]===maxFreq).map(x=>x[0])
 return {n,a,mean,median,variance,sd,q1,q3,iqr,mad,min:a[0],max:a.at(-1),p90:quantile(a,.9),p95:quantile(a,.95),p99:quantile(a,.99),cv:mean?sd/Math.abs(mean):null,skew:sd?a.reduce((s,v)=>s+((v-mean)/sd)**3,0)/n:null,kurtosis:sd?a.reduce((s,v)=>s+((v-mean)/sd)**4,0)/n-3:null,mode:maxFreq>1&&modes.length===1?modes[0]:null,trim:trim.reduce((s,v)=>s+v,0)/trim.length,winsor:winsor.reduce((s,v)=>s+v,0)/n}
}
export function outlierSet(rows,method='category',factor=1.5){
 const groups=new Map(),out=new Set()
 for(const r of rows){if(!(r.withdrawal>0))continue;const key=method==='category'?r.category:'all';const list=groups.get(key)||[];list.push(r);groups.set(key,list)}
 for(const rs of groups.values()){if(rs.length<5)continue;const d=describe(rs.map(r=>r.withdrawal));for(const r of rs){const flagged=method==='mad'?d.mad>0&&.67448975*(r.withdrawal-d.median)/d.mad>3.5:method==='p95'?r.withdrawal>d.p95:r.withdrawal>d.q3+factor*d.iqr;if(flagged)out.add(r.id)}}
 return out
}
export function histogram(values,bins=24,log=false){
 const a=values.filter(v=>Number.isFinite(v)&&(!log||v>0)).map(v=>log?Math.log10(v):v)
 const d=describe(a);if(!d)return null
 const min=d.min===d.max?d.min-.5:d.min,max=d.min===d.max?d.max+.5:d.max,width=(max-min)/bins,counts=Array(bins).fill(0)
 for(const v of a)counts[Math.max(0,Math.min(bins-1,Math.floor((v-min)/width)))]++
 return {d,min,max,width,counts}
}
export function densityAt(x,values,kind,binWidth){
 const d=describe(values);if(!d||d.n<2)return 0
 const normal=(v,m,s)=>s>0?Math.exp(-.5*((v-m)/s)**2)/(s*Math.sqrt(2*Math.PI)):0
 let pdf=0
 if(kind==='normal')pdf=normal(x,d.mean,d.sd)
 else if(kind==='lognormal'){const l=describe(values.filter(v=>v>0).map(Math.log));if(x>0&&l)pdf=normal(Math.log(x),l.mean,l.sd)/x}
 else {const scale=Math.min(d.sd,d.iqr>0?d.iqr/1.349:d.sd),h=1.06*scale*d.n**(-.2);if(h>0)pdf=values.reduce((s,v)=>s+normal(x,v,h),0)/d.n}
 return pdf*d.n*binWidth
}
export function coveredDays(statements,accounts,from='',to=''){
 const all=new Set(),byAccount=new Map()
 for(const s of statements){if(!accounts.includes(s.accountId)||!s.start||!s.end||s.warnings?.length)continue;const days=byAccount.get(s.accountId)||new Set();const start=Date.parse(s.start),end=Date.parse(s.end);if(!Number.isFinite(start)||!Number.isFinite(end)||end-start>3660*86400000)continue;for(let t=start;t<=end;t+=86400000){const day=new Date(t).toISOString().slice(0,10);if((!from||day>=from)&&(!to||day<=to))days.add(day)}byAccount.set(s.accountId,days)}
 for(const days of byAccount.values())for(const day of days)if(accounts.every(a=>byAccount.get(a)?.has(day)))all.add(day)
 return [...all].sort()
}
export function dailyTotals(rows,coverage=[]){const m=new Map(coverage.map(d=>[d,0]));for(const r of rows)if(r.dateStr&&r.withdrawal>0)m.set(r.dateStr,(m.get(r.dateStr)||0)+Math.round(r.withdrawal*100));return [...m].sort((a,b)=>a[0].localeCompare(b[0])).map(([date,cents])=>({date,total:cents/100,covered:coverage.includes(date)}))}
