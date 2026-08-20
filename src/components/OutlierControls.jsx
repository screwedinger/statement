export default function OutlierControls({ excludeOutliers, setExcludeOutliers, sensitivity, setSensitivity, summary }) {
  return (
    <div className="glass rounded-2xl p-3 sm:p-4 mb-6 fade-in">
      <div className="flex flex-wrap items-center gap-3">
        <label className="switch">
          <input type="checkbox" checked={excludeOutliers} onChange={(e) => setExcludeOutliers(e.target.checked)} />
          <span className="slider" />
        </label>
        <div className="flex-1 min-w-[220px]">
          <p className="text-xs font-semibold">Exclude outliers from analytics</p>
          <p className="text-[11px]" style={{ color: 'var(--text-2)' }}>
            Big one-off payments (annual fees, penalties) can make your average spend look much bigger than a
            typical month. Flip this on to see your normal spending pattern.
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <label className="text-xs" style={{ color: 'var(--text-2)' }}>
            Sensitivity (IQR ×)
          </label>
          <input
            type="number"
            min="1"
            max="6"
            step="0.5"
            value={sensitivity}
            onChange={(e) => setSensitivity(e.target.value)}
            className="w-16 px-2 py-1.5 rounded-lg text-xs"
          />
        </div>
      </div>
      <p className="text-[11px] mt-2.5" style={{ color: 'var(--text-2)' }}>
        {summary}
      </p>
    </div>
  )
}
