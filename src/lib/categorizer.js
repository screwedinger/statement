// Ordered from most specific to most generic. Generic "Transfers" (which matches any UPI/NEFT/IMPS
// remark) must stay near the end so specific merchant/keyword rules get first pick.
const RULES = [
  ['Refunds', ['refund', 'cashback', 'reversal', 'reversed']],
  ['Fees', ['fee', 'charges', 'gst', 'penalty', 'amc', 'annual maintenance', 'service charge', 'sms charges', 'cheque return', 'fine', 'stamp duty']],
  ['Salary', ['salary', 'payroll', 'sal cr', 'stipend']],
  ['Investments', ['zerodha', 'groww', 'upstox', 'mutual fund', 'sip ', 'nps', 'angel one', 'demat', 'coin ']],
  ['Insurance', ['insurance', 'lic ', 'premium', 'policybazaar', 'life ']],
  ['Rent', ['rent', 'landlord']],
  ['EMI', ['emi', 'loan', 'bajaj finance', 'moneyview', 'navi', 'cred ']],
  ['Education', ['tuition', 'university', 'college', 'udemy', 'coursera', 'byju', 'unacademy', 'school fee']],
  ['Health', ['pharmacy', 'pharmeasy', 'netmeds', 'apollo', 'hospital', 'clinic', 'doctor', 'medlife', '1mg', 'diagnostic']],
  ['Groceries', ['blinkit', 'zepto', 'bigbasket', 'instamart', 'grofers', 'dmart', 'grocery', 'reliance fresh', 'spencer']],
  ['Food', ['swiggy', 'zomato', 'food', 'restaurant', 'cafe', 'dominos', 'mcdonald', 'kfc', 'pizza', 'eatsure']],
  ['Shopping', ['amazon', 'flipkart', 'myntra', 'ajio', 'nykaa', 'mall', 'shop', 'meesho', 'snapdeal']],
  ['Fuel', ['petrol', 'fuel', 'hpcl', 'iocl', 'bpcl', 'shell', 'indianoil']],
  ['Travel', ['uber', 'ola', 'irctc', 'flight', 'indigo', 'air india', 'railway', 'redbus', 'makemytrip', 'yatra', 'goibibo', 'vistara', 'spicejet']],
  ['Entertainment', ['netflix', 'prime video', 'hotstar', 'spotify', 'bookmyshow', 'pvr', 'inox', 'gaana', 'youtube premium', 'disney']],
  ['Bills', ['electricity', 'water bill', 'recharge', 'dth', 'broadband', 'gas ', 'billdesk', 'wifi', 'postpaid']],
  ['ATM', ['atm ', 'atm/', 'cash withdrawal', 'cash wdl', 'self withdrawal']],
  ['Transfers', ['upi/', 'neft', 'imps', 'rtgs', 'trf/', 'transfer to', 'transfer from']],
]

const CATEGORY_COLORS = {
  Refunds: '#22c55e',
  Fees: '#dc2626',
  Salary: '#10b981',
  Investments: '#06b6d4',
  Insurance: '#d946ef',
  Rent: '#f97316',
  EMI: '#be123c',
  Education: '#6366f1',
  Health: '#14b8a6',
  Groceries: '#84cc16',
  Food: '#f59e0b',
  Shopping: '#8b5cf6',
  Fuel: '#eab308',
  Travel: '#0ea5e9',
  Entertainment: '#ec4899',
  Bills: '#fb7185',
  ATM: '#94a3b8',
  Transfers: '#3b82f6',
  Misc: '#64748b',
}

const MODE_COLORS = {
  UPI: '#8b5cf6',
  NEFT: '#0ea5e9',
  IMPS: '#14b8a6',
  RTGS: '#6366f1',
  'ATM/Cash': '#94a3b8',
  Card: '#f59e0b',
  'Cheque/Transfer': '#f97316',
  'ACH/NACH': '#64748b',
  Other: '#64748b',
}

export function categorize(remarksRaw, isExpense) {
  const r = (remarksRaw || '').toLowerCase()
  for (const [category, keywords] of RULES) {
    if (category === 'Salary' && isExpense) continue
    if (keywords.some((k) => {
      const needle = k.trim()
      const index = r.indexOf(needle)
      return index >= 0 && (!/[a-z0-9]/.test(needle[0]) || index === 0 || !/[a-z0-9]/.test(r[index - 1])) && (!/[a-z0-9]/.test(needle.at(-1)) || !/[a-z0-9]/.test(r[index + needle.length] || ''))
    })) return category
  }
  return 'Misc'
}

export function extractMerchant(remarksRaw) {
  const r = (remarksRaw || '').trim()
  if (!r) return 'Unknown'
  if (/^(ACH|NACH|ECS)(?:\/|\b)/i.test(r)) return 'Unidentified beneficiary'
  if (/^(NEFT|IMPS|RTGS)(?:\/|\b)/i.test(r)) return 'Unidentified beneficiary'
  const parts = r
    .split('/')
    .map((p) => p.trim())
    .filter(Boolean)
  if (parts.length >= 2 && /^(UPI|NEFT|IMPS|RTGS|TRF)$/i.test(parts[0])) {
    return parts[1] || 'Unknown'
  }
  return 'Unidentified beneficiary'
}

/** Classify the payment rail independently of category — this answers "UPI vs everything else". */
export function extractPaymentMode(remarksRaw) {
  const r = (remarksRaw || '').toUpperCase()
  if (/^(ACH|NACH|ECS)(?:\/|\b)/.test(r)) return 'ACH/NACH'
  if (r.indexOf('UPI') === 0 || r.indexOf('UPI/') > -1) return 'UPI'
  if (r.indexOf('NEFT') === 0 || r.indexOf('NEFT') > -1) return 'NEFT'
  if (r.indexOf('IMPS') === 0 || r.indexOf('IMPS') > -1) return 'IMPS'
  if (r.indexOf('RTGS') === 0 || r.indexOf('RTGS') > -1) return 'RTGS'
  if (r.indexOf('ATM') > -1 || r.indexOf('CASH WITHDRAWAL') > -1) return 'ATM/Cash'
  if (r.indexOf('POS') > -1 || r.indexOf('CARD') > -1) return 'Card'
  if (r.indexOf('TRF') === 0 || r.indexOf('CHQ') > -1 || r.indexOf('CHEQUE') > -1) return 'Cheque/Transfer'
  return 'Other'
}

export function colorFor(category) {
  return CATEGORY_COLORS[category] || '#64748b'
}

export function modeColorFor(mode) {
  return MODE_COLORS[mode] || '#64748b'
}
