import { AlertCircle } from './icons/Icons'

export default function ErrorBanner({ messages, softWarning }) {
  if (!messages || messages.length === 0) return null
  const color = softWarning ? 'var(--warn)' : 'var(--neg)'
  return (
    <div className="max-w-2xl mx-auto mt-5 glass rounded-2xl p-4 border" style={{ borderColor: 'rgba(244,63,94,0.35)' }}>
      <div className="flex items-start gap-2.5 text-left">
        <AlertCircle className="icon mt-0.5 shrink-0" style={{ color }} />
        <div className="text-xs space-y-1" style={{ color: 'var(--text-1)' }}>
          {messages.map((m, i) => (
            <p key={i}>{m}</p>
          ))}
        </div>
      </div>
    </div>
  )
}
