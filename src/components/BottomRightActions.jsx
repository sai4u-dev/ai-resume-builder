import { useState } from 'react'
import { Plus, Gauge, Download, FileText } from 'lucide-react'

export default function BottomRightActions() {
  const [isHovering, setIsHovering] = useState(false)
  const [isOpen, setIsOpen] = useState(false)

  const show = isHovering || isOpen

  return (
    <>
      {/* Hover trigger - FAB at bottom-right */}
      <div
        className="fixed bottom-4 right-4 z-50 group"
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Actions menu"
        role="button"
        tabIndex={0}
      >
        <div
          className="relative inline-flex h-12 w-12 items-center justify-center rounded-full bg-violet-600 text-white text-xl group-hover:bg-violet-500 transition-colors flex items-center justify-center"
        >
          <Plus size={24} />
        </div>

        {/* Indicator ring when active */}
        <div
          className="absolute -inset-1 rounded-full border-2 border-white/10 opacity-75 group-hover:opacity-100 transition-opacity"
        />
      </div>

      {/* Popup panel */}
      <div
        className={`fixed bottom-14 right-4 z-50 w-80 rounded-2xl border border-white/[0.1] bg-white/[0.03] p-4 shadow-2xl shadow-black/[0.3] transition-all duration-300 ease-out opacity-${show ? '100' : '0'} `}
      >
        {/* ATS score button */}
        <button
          className="w-full py-3 text-left text-[12px] font-medium text-white bg-violet-600 hover:bg-violet-500 rounded-md mb-2 transition-colors"
          onClick={() => window.location.href = '/dashboard'}
        >
          <Gauge size={13} className="text-emerald-400 mr-2" /> ATS score
        </button>

        {/* Download button */}
        <button
          className="w-full py-3 text-left text-[12px] font-medium text-white bg-indigo-600 hover:bg-indigo-500 rounded-md mb-2 transition-colors"
          onClick={() => window.location.href = '/'}
        >
          <Download size={14} /> Download
        </button>

        {/* Preview button */}
        <button
          className="w-full py-3 text-left text-[12px] font-medium text-white bg-emerald-600 hover:bg-emerald-500 rounded-md transition-colors"
          onClick={() => window.location.href = '/resume'}
        >
          <FileText size={14} className="text-violet-2 mr-2" /> Preview
        </button>
      </div>
    </>
  )
}