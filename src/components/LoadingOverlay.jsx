import { Spinner } from './icons/Icons'

export default function LoadingOverlay({ show }) {
  if (!show) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ backdropFilter: 'blur(14px)', background: 'rgba(10,8,16,0.72)' }}>
      <div className="glass-strong rounded-3xl p-8 text-center">
        <Spinner className="spin mx-auto mb-4" style={{ width: 44, height: 44 }} />
        <p className="text-sm font-semibold">Parsing your statement…</p>
        <p className="text-xs mt-1" style={{ color: 'var(--text-2)' }}>
          Detecting columns, classifying transactions &amp; flagging outliers
        </p>
      </div>
    </div>
  )
}
