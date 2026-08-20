export function useChartColors() {
  const textColor =
    (typeof document !== 'undefined' &&
      getComputedStyle(document.body).getPropertyValue('--text-1').trim()) ||
    '#aca8c4'
  const gridColor =
    (typeof document !== 'undefined' &&
      getComputedStyle(document.body).getPropertyValue('--border-soft').trim()) ||
    'rgba(255,255,255,0.07)'
  return { textColor, gridColor }
}
