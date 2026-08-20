export function mean(arr) {
  return arr.length ? arr.reduce((s, v) => s + v, 0) / arr.length : 0
}

export function median(arr) {
  if (arr.length === 0) return 0
  const sorted = arr.slice().sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2
}

export function quartile(sortedArr, q) {
  if (sortedArr.length === 0) return 0
  const pos = q * (sortedArr.length - 1)
  const base = Math.floor(pos)
  const rest = pos - base
  if (sortedArr[base + 1] !== undefined) {
    return sortedArr[base] + rest * (sortedArr[base + 1] - sortedArr[base])
  }
  return sortedArr[base]
}

/** IQR-based upper bound: values above this are considered outliers (standard boxplot rule). */
export function iqrUpperBound(arr, multiplier) {
  if (arr.length < 4) return Infinity // not enough data to meaningfully detect outliers
  const sorted = arr.slice().sort((a, b) => a - b)
  const q1 = quartile(sorted, 0.25)
  const q3 = quartile(sorted, 0.75)
  const iqr = q3 - q1
  return q3 + multiplier * iqr
}
