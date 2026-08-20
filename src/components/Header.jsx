import { LogoMark, UploadCloud, Trash } from './icons/Icons'

export default function Header({ hasData, onNewUpload, onClearData }) {
  return (
    <header
      className="sticky top-0 z-40 border-b"
      style={{ borderColor: 'var(--border-soft)', backdropFilter: 'blur(20px)', background: 'rgba(10,8,16,0.55)' }}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg,var(--accent-a),var(--accent-b))', boxShadow: '0 6px 18px -4px rgba(139,92,246,0.6)' }}
          >
            <LogoMark className="icon text-white" style={{ width: 20, height: 20 }} />
          </div>
          <div>
            <h1 className="text-[15px] sm:text-base font-bold tracking-tight grad-text leading-none">Statement Analyzer</h1>
            <p className="text-[11px] leading-none mt-1" style={{ color: 'var(--text-2)' }}>
              ICICI Bank · Parsed locally in your browser
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {hasData && (
            <button
              type="button"
              onClick={onNewUpload}
              className="btn-ghost px-3.5 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5"
            >
              <UploadCloud className="icon" />
              New Upload
            </button>
          )}
          {hasData && (
            <button
              type="button"
              onClick={onClearData}
              title="Clear saved data"
              className="btn-ghost w-9 h-9 rounded-full flex items-center justify-center"
            >
              <Trash className="icon" />
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
