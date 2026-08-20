export default function ChartCard({ title, badge, badgeColor, badgeTextColor, height = 'h-64', footer, colSpan, children, isEmpty, emptyText }) {
  return (
    <div className={`glass rounded-2xl p-5 card-hover ${colSpan || ''}`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-sm font-display">{title}</h3>
        {badge && (
          <span
            className="text-[10px] px-2 py-0.5 rounded-full"
            style={{ background: badgeColor || 'var(--panel-strong)', color: badgeTextColor || (badgeColor ? undefined : 'var(--text-2)') }}
          >
            {badge}
          </span>
        )}
      </div>
      <div className={height}>
        {isEmpty ? (
          <div className="h-full flex items-center justify-center text-xs" style={{ color: 'var(--text-2)' }}>
            {emptyText || 'Not enough data to show this chart.'}
          </div>
        ) : (
          children
        )}
      </div>
      {footer && (
        <p className="text-[10px] mt-2" style={{ color: 'var(--text-2)' }}>
          {footer}
        </p>
      )}
    </div>
  )
}
