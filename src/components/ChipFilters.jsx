import { colorFor, modeColorFor } from '../lib/categorizer'

function Chip({ label, color, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`chip-btn ${active ? 'active' : ''}`}
      style={active ? { background: color, boxShadow: `0 0 0 1px ${color}, 0 4px 14px -4px ${color}` } : undefined}
    >
      {label}
    </button>
  )
}

export default function ChipFilters({ categories, modes, activeCategories, activeModes, onToggleCategory, onToggleMode }) {
  return (
    <div className="glass rounded-2xl p-3 sm:p-4 mb-3 fade-in">
      <div className="flex items-start gap-2 mb-2.5 flex-wrap">
        <span className="section-label mt-1 mr-1">Category</span>
        <div className="flex flex-wrap gap-1.5">
          {categories.map((c) => (
            <Chip key={c} label={c} color={colorFor(c)} active={activeCategories.has(c)} onClick={() => onToggleCategory(c)} />
          ))}
        </div>
      </div>
      <div className="flex items-start gap-2 flex-wrap">
        <span className="section-label mt-1 mr-1">Payment mode</span>
        <div className="flex flex-wrap gap-1.5">
          {modes.map((m) => (
            <Chip key={m} label={m} color={modeColorFor(m)} active={activeModes.has(m)} onClick={() => onToggleMode(m)} />
          ))}
        </div>
      </div>
    </div>
  )
}
