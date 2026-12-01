export const TAXONOMY={
'Food & dining':['Canteen','Mess','Restaurants','Food delivery','Street food'],
'Snacks & drinks':['Tea & coffee','Cold drinks','Chips & snacks','Desserts','Late-night snacks'],
'Sports & recreation':['Pool & snooker','Badminton','Turf & football','Gym','Bowling','Other sports'],
'Social & outings':['Hangouts','Parties','Group activities'],
'Entertainment':['Cinema','Gaming','Streaming','Events'],
'Shopping':['Clothing','Electronics','Accessories','Online shopping'],
'Transportation':['Auto & cab','Public transport','Fuel'],
'Hostel & living':['Hostel fees','Laundry','Room supplies','Groceries'],
'Education':['Tuition','Books','Stationery','Courses','Exams'],
'Personal care':['Haircuts','Grooming','Skincare','Hygiene'],
'Health':['Medicines','Doctor','Medical tests'],
'Technology':['Software','Hosting','Digital subscriptions'],
'Trips & travel':['Hotels','Flights','Trains','Vacations'],
'Gifts':['Gifts','Donations'],
'Personal transfers':['Friends','Family','Reimbursements','Shared bills'],
'Financial':['Investments','Internal transfers','Loans','Interest'],
'Bills & charges':['Telecom','Bank charges','Utilities'],
'Uncategorized':[]}
export const PATTERNS=['Unspecified','Routine','Exceptional']
export const NECESSITIES=['Unspecified','Essential','Discretionary']
export const CONTEXTS=['Unspecified','Solo','Friends','Family','College']
const rules=[
 ['Sports & recreation','Pool & snooker',/\b(pool|snooker|billiards)\b/i],
 ['Sports & recreation','Badminton',/\bbadminton\b/i],
 ['Sports & recreation','Turf & football',/\b(turf|football|futsal)\b/i],
 ['Sports & recreation','Gym',/\b(gym|fitness)\b/i],
 ['Food & dining','Canteen',/\b(canteen|cafeteria)\b/i],
 ['Food & dining','Mess',/\bmess\b/i],
 ['Food & dining','Food delivery',/\b(zomato|swiggy)\b/i],
 ['Snacks & drinks','Tea & coffee',/\b(tea|chai|coffee|starbucks)\b/i],
 ['Snacks & drinks','Desserts',/\b(ice cream|dessert|waffle)\b/i],
 ['Hostel & living','Laundry',/\blaundry\b/i],
 ['Personal care','Haircuts',/\b(salon|barber|haircut)\b/i],
 ['Entertainment','Cinema',/\b(pvr|inox|cinema)\b/i],
 ['Transportation','Auto & cab',/\b(uber|rapido|ola)\b/i]]
export function suggestLifestyle(r){
 const text=[r.merchant,r.remarks].join(' ')
 const match=rules.find(x=>x[2].test(text))
 if(match)return {category:match[0],subcategory:match[1]}
 const map={Food:'Food & dining',Groceries:'Hostel & living',Travel:'Trips & travel',Fuel:'Transportation',Bills:'Bills & charges',Fees:'Bills & charges',Investments:'Financial',Transfers:'Personal transfers',Misc:'Uncategorized',ATM:'Financial',EMI:'Financial'}
 return {category:map[r.category]||r.category||'Uncategorized',subcategory:''}
}
export function analysisBasis(rows,basis){
 const out=rows.filter(r=>r.withdrawal>0)
 if(basis==='confirmed')return out.filter(r=>r.type==='Spending')
 if(basis==='routine')return out.filter(r=>r.type==='Spending'&&r.pattern==='Routine')
 if(basis==='everyday')return out.filter(r=>['Spending','Unclassified'].includes(r.type)&&r.pattern!=='Exceptional'&&!['Financial','Investments','Transfers','Personal transfers','ATM','EMI','Salary'].includes(r.category))
 return out
}
export function linkedNet(row,allRows){
 if(!(row.withdrawal>0))return 0
 const refunded=allRows.filter(r=>r.reimbursementFor===row.id&&r.deposit>0).reduce((s,r)=>s+Math.round(r.deposit*100),0)
 return Math.max(0,Math.round(row.withdrawal*100)-refunded)/100
}
