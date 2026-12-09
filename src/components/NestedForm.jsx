import { useState } from 'react'
import RenderingBasicForm from './RenderBasicForm'

const NestedForm = ({ nestedData, section, labelFormatter, inputChange }) => {
  const tabs = Object.keys(nestedData || {})
  const [activeTab, setActiveTab] = useState(tabs[0] || null)
  const [skippedTabs, setSkippedTabs] = useState([])

  const handleSkipTab = () => {
    setSkippedTabs((prev) => [...prev, activeTab])
    const currentIndex = tabs.indexOf(activeTab)
    if (currentIndex < tabs.length - 1) setActiveTab(tabs[currentIndex + 1])
  }

  function hasSkippableFields() {
    const questions = nestedData[activeTab]
    if (!questions || !Array.isArray(questions)) return false
    return questions.some((q) => q.canSkip === true)
  }

  return (
    <div className="space-y-0">
      {/* Tab strip */}
      <div className="flex flex-wrap gap-2 pb-5 mb-6 border-b border-white/[0.07]">
        {tabs.map((key) => {
          const isActive = activeTab === key
          const isSkipped = skippedTabs.includes(key)
          return (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              type="button"
              className={`relative px-4 py-2 rounded-lg text-[11px] font-semibold tracking-[0.1em] uppercase transition-all duration-200
                ${isActive
                  ? 'bg-violet text-white shadow-[0_4px_18px_rgba(139,92,246,0.4)]'
                  : isSkipped
                    ? 'bg-white/[0.02] text-silver-2 border border-white/[0.07] line-through'
                    : 'bg-white/[0.03] text-silver border border-white/[0.08] hover:border-violet/40 hover:text-white hover:bg-white/[0.05]'
                }`}
            >
              {labelFormatter ? labelFormatter(key) : key}
            </button>
          )
        })}
      </div>

      {/* Tab panels */}
      <div>
        {tabs.map((key) => {
          const isSkipped = skippedTabs.includes(key)
          return (
            <div key={key} className={activeTab === key ? 'block' : 'hidden'}>
              {isSkipped && (
                <div className="flex items-center gap-2 mb-4">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-wider uppercase text-violet-2 bg-violet/10 border border-violet/25 px-3 py-1 rounded-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-violet-2 inline-block" />
                    Skipped
                  </span>
                </div>
              )}

              {hasSkippableFields() && !isSkipped && (
                <div className="flex justify-end mb-4">
                  <button
                    type="button"
                    onClick={handleSkipTab}
                    className="text-[11px] font-semibold text-silver border border-white/10 bg-white/[0.03] hover:bg-white/[0.06] hover:text-white px-3 py-1.5 rounded-lg transition-all duration-150"
                  >
                    Skip this section →
                  </button>
                </div>
              )}

              <RenderingBasicForm
                questions={nestedData[key] || []}
                inputChange={(text, item) => inputChange(text, item, key)}
                section={section}
                subsectionKey={key}
              />
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default NestedForm
