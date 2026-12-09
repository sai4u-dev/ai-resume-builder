import { useState } from 'react'
import PreviewResume from './PreviewResume'
import { useSelector } from 'react-redux'
import { FORM_SECTIONS } from '../constant'
import useDragAndDrop from '../utils/dragAndDrop/dragAndDrop'
import useResumeSection from '../utils/renderResume/renderResume.jsx'

function PreviewWrapper() {
  const data = useSelector((state) => state.formData)
  const [userData] = useState(() => {
    if (data && Object.keys(data).length > 0) return data
    try { return JSON.parse(localStorage.getItem('userData') || '{}') } catch { return {} }
  })

  function hasSection(section) {
    if (!section) return false
    if (Array.isArray(section)) return section.some((q) => q?.answer?.trim())
    if (typeof section === 'object') {
      return Object.values(section).some(
        (sub) => Array.isArray(sub) && sub.some((q) => q?.answer?.trim())
      )
    }
    return false
  }

  function getAns(sectionArray, questionLabel) {
    return sectionArray?.find((q) => q.displayQuestion === questionLabel)?.answer || ''
  }

  const initialSections = [
    FORM_SECTIONS.SKILLS,
    FORM_SECTIONS.PROJECT,
    FORM_SECTIONS.EDUCATION,
    FORM_SECTIONS.CERTIFICATIONS,
  ]

  const { sectionsOrder, onDragStart, onDragOver, onDrop, onDragEnd, getSectionContainerStyle } =
    useDragAndDrop(initialSections)

  const { renderSkills, renderEducation, renderProjects, renderCertifications } =
    useResumeSection({ userData, hasSection, getAns, onDragStart, onDragOver, onDrop, onDragEnd, getSectionContainerStyle })

  const sectionRenderMap = {
    skills: renderSkills,
    projects: renderProjects,
    education: renderEducation,
    certifications: renderCertifications,
  }

  if (!userData || Object.keys(userData).length === 0) {
    return (
      <div className="flex min-h-[560px] flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-white/12 bg-white/[0.02]">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-violet/25 bg-violet/10 text-violet-2">
          <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none">
            <path d="M9 12h6M12 9v6M4 6h16M4 18h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </div>
        <p className="text-sm font-medium text-white">No resume data yet</p>
        <p className="text-xs text-silver">Complete the builder to see your preview here.</p>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="h-2 w-2 rounded-full bg-violet shadow-[0_0_0_4px_rgba(139,92,246,0.15)]" />
          <p className="text-[13px] font-medium text-white">Resume preview</p>
          <span className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-400">Ready</span>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[11px] font-medium text-silver">
          <svg className="w-3 h-3" viewBox="0 0 12 12" fill="none">
            <path d="M4 3v6M8 3v6M2 5l2-2 2 2M6 7l2 2 2-2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Drag sections to reorder
        </span>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-3 md:p-5">
        <div className="preview-scale-wrap overflow-x-auto">
          <div className="mx-auto w-[794px] max-w-none rounded-lg bg-white shadow-[0_20px_80px_rgba(0,0,0,0.5)] overflow-hidden">
            <PreviewResume
              userData={userData}
              hasSection={hasSection}
              sectionRenderMap={sectionRenderMap}
              getAns={getAns}
              sectionsOrder={sectionsOrder}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

export default PreviewWrapper
