import React, { useMemo } from 'react'
import { useSelector } from 'react-redux'

function ProgressBar({ submittedFormCount }) {
  const allForms = useSelector((state) => state.formData)

  const allFormCount = useMemo(() => {
    if (allForms) return Math.max(Object.keys(allForms).length - 2, 1)
    return 0
  }, [allForms])

  const pct = Math.min((submittedFormCount / Math.max(allFormCount, 1)) * 100, 100)

  return (
    <div className="w-full" aria-label={`Step ${submittedFormCount} of ${allFormCount}`}>
      <div className="mb-2.5 flex items-center justify-between text-[11px] font-medium">
        <span className="text-violet-2 tracking-[0.14em] uppercase">Step {Math.min(submittedFormCount, allFormCount)} of {allFormCount}</span>
        <span className="text-silver-2">{Math.round(pct)}% complete</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
        <div
          className="h-full rounded-full bg-gradient-to-r from-violet-glow via-violet to-violet-2 shadow-[0_0_12px_rgba(139,92,246,0.5)] transition-all duration-700 ease-out"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}

export default ProgressBar
