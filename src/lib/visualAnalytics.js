export function treemapLayout(items,x=0,y=0,w=1,h=1){
 const valid=items.filter(g=>g.total>0)
 if(!valid.length)return []
 if(valid.length===1)return [{...valid[0],x,y,w,h}]
 const total=valid.reduce((s,g)=>s+g.total,0)
 let k=1,left=valid[0].total
 while(k<valid.length-1&&Math.abs(total/2-left-valid[k].total)<Math.abs(total/2-left)){left+=valid[k].total;k++}
 const p=left/total
 return w>=h?[...treemapLayout(valid.slice(0,k),x,y,w*p,h),...treemapLayout(valid.slice(k),x+w*p,y,w*(1-p),h)]:[...treemapLayout(valid.slice(0,k),x,y,w,h*p),...treemapLayout(valid.slice(k),x,y+h*p,w,h*(1-p))]
}
const cents=(rows,key)=>rows.reduce((s,r)=>s+Math.round((r[key]||0)*100),0)
function totals(rows,key){const m=new Map();for(const r of rows){const n=Math.round((r[key]||0)*100);if(n>0)m.set(r.type||'Unclassified',(m.get(r.type||'Unclassified')||0)+n)}return [...m].map(([name,value])=>({name,value:value/100})).sort((a,b)=>b.value-a.value)}
export function cashFlowParts(rows){
 const incoming=totals(rows,'deposit'),outgoing=totals(rows,'withdrawal'),inc=cents(rows,'deposit'),out=cents(rows,'withdrawal')
 if(out>inc)incoming.push({name:'Net draw on existing funds',value:(out-inc)/100,adjustment:true})
 if(inc>out)outgoing.push({name:'Net retained funds',value:(inc-out)/100,adjustment:true})
 return {incoming,outgoing,total:Math.max(inc,out)/100,net:(inc-out)/100}
}
export function comparableMonths(rows,coverage){
 const keys=[...new Set(coverage.map(d=>d.slice(0,7)))].sort()
 if(keys.length<2)return null
 const current=keys.at(-1),previous=keys.at(-2),date=new Date(current+'-01T00:00:00Z')
 date.setUTCMonth(date.getUTCMonth()-1)
 if(date.toISOString().slice(0,7)!==previous)return null
 const set=new Set(coverage)
 let cutoff=0
 for(let i=1;i<=31;i++){const suffix='-'+String(i).padStart(2,'0');if(!set.has(previous+suffix)||!set.has(current+suffix))break;cutoff=i}
 if(!cutoff)return null
 const end=String(cutoff).padStart(2,'0')
 const old=rows.filter(r=>r.dateStr>=previous+'-01'&&r.dateStr<=previous+'-'+end),now=rows.filter(r=>r.dateStr>=current+'-01'&&r.dateStr<=current+'-'+end)
 const byCat=rs=>{const m=new Map();for(const r of rs)m.set(r.category||'Uncategorized',(m.get(r.category||'Uncategorized')||0)+Math.round((r.withdrawal||0)*100));return m}
 const a=byCat(old),b=byCat(now),changes=[...new Set([...a.keys(),...b.keys()])].map(name=>({name,delta:((b.get(name)||0)-(a.get(name)||0))/100})).filter(g=>g.delta!==0).sort((a,b)=>Math.abs(b.delta)-Math.abs(a.delta))
 return {previous,current,cutoff,before:cents(old,'withdrawal')/100,after:cents(now,'withdrawal')/100,changes}
}
export function correlation(rows,coverage,categories){
 if(coverage.length<14)return null
 const byDay=new Map(coverage.map(d=>[d,new Map()]))
 for(const r of rows){const day=byDay.get(r.dateStr);if(day&&r.withdrawal>0)day.set(r.category,(day.get(r.category)||0)+r.withdrawal)}
 const columns=categories.map(c=>coverage.map(d=>byDay.get(d).get(c)||0))
 const centered=columns.map(a=>{const mean=a.reduce((s,v)=>s+v,0)/a.length;return a.map(v=>v-mean)})
 return centered.map(a=>centered.map(b=>{const denom=Math.sqrt(a.reduce((s,v)=>s+v*v,0)*b.reduce((s,v)=>s+v*v,0));return denom?Math.max(-1,Math.min(1,a.reduce((s,v,i)=>s+v*b[i],0)/denom)):null}))
}
