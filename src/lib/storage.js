const DATA_KEY = 'sa_transactions_v3'

export function save(transactions) {
  try {
    localStorage.setItem(DATA_KEY, JSON.stringify(transactions))
  } catch (e) {
    console.warn('localStorage save failed', e)
  }
}

export function load() {
  try {
    const raw = localStorage.getItem(DATA_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function clear() {
  try {
    localStorage.removeItem(DATA_KEY)
  } catch {
    // ignore
  }
}
