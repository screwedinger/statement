import { useRef, useState } from 'react'
import { FileIcon, UploadCloud } from './icons/Icons'
import ErrorBanner from './ErrorBanner'

export default function UploadView({ onFile, error }) {
  const fileInputRef = useRef(null)
  const [dragging, setDragging] = useState(false)

  const handleBrowseClick = () => fileInputRef.current?.click()

  const handleFileChange = (e) => {
    const file = e.target.files && e.target.files[0]
    if (file) onFile(file)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragging(false)
    const file = e.dataTransfer.files && e.dataTransfer.files[0]
    if (file) onFile(file)
  }

  return (
    <section className="fade-in">
      <div className="max-w-2xl mx-auto text-center mb-8">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-2">Understand your money, instantly.</h2>
        <p className="text-sm sm:text-[15px]" style={{ color: 'var(--text-1)' }}>
          Drop your ICICI Bank original Excel or CSV statement below. Everything is parsed and analyzed right here in your
          browser — nothing is uploaded anywhere.
        </p>
      </div>

      <div
        className={`dropzone glass rounded-3xl max-w-2xl mx-auto p-10 sm:p-14 text-center card-hover ${dragging ? 'drag' : ''}`}
        onClick={handleBrowseClick}
        onDragEnter={(e) => { e.preventDefault(); e.stopPropagation(); setDragging(true) }}
        onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); setDragging(true) }}
        onDragLeave={(e) => { e.preventDefault(); e.stopPropagation(); setDragging(false) }}
        onDrop={handleDrop}
      >
        <div
          className="w-16 h-16 mx-auto rounded-2xl flex items-center justify-center mb-5 pointer-events-none"
          style={{ background: 'linear-gradient(135deg,rgba(139,92,246,.22),rgba(249,115,22,.18))', border: '1px solid var(--border)' }}
        >
          <FileIcon className="icon" style={{ width: 28, height: 28, color: 'var(--accent-a)' }} />
        </div>
        <p className="font-semibold text-[15px] mb-1 pointer-events-none">Drag &amp; drop your statement here</p>
        <p className="text-xs mb-5 pointer-events-none" style={{ color: 'var(--text-2)' }}>
          .xls, .xlsx or .csv from ICICI — no cleanup required
        </p>
        <button type="button" className="btn-primary px-5 py-2.5 rounded-full text-sm inline-flex items-center gap-2 pointer-events-none">
          <UploadCloud className="icon" />
          Browse file
        </button>
        <input ref={fileInputRef} type="file" accept=".csv,.xls,.xlsx,text/csv,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" className="hidden" onChange={handleFileChange} />
        <p className="text-[11px] mt-6 pointer-events-none" style={{ color: 'var(--text-2)' }}>
          Auto-detects the transaction table and columns · 19-category classification · UPI/NEFT/IMPS breakdown · outlier detection
        </p>
      </div>

      <ErrorBanner messages={error?.messages} softWarning={error?.soft} />
    </section>
  )
}
