const SECTION_LABELS = {
  summary: 'Profile',
  experience: 'Experience',
  projects: 'Projects',
  education: 'Education',
  skills: 'Skills',
}

function ThumbHeader({ header, accent }) {
  if (header === 'gradient') {
    return (
      <div
        className="px-3 pb-3 pt-3.5"
        style={{ background: `linear-gradient(135deg, ${accent} 0%, #312E81 100%)` }}
      >
        <div className="h-2 w-[55%] rounded-sm bg-white/90" />
        <div className="mt-1 h-1 w-[35%] rounded-sm bg-white/55" />
        <div className="mt-2.5 flex gap-1.5">
          <span className="h-0.5 w-6 rounded bg-white/40" />
          <span className="h-0.5 w-5 rounded bg-white/40" />
          <span className="h-0.5 w-7 rounded bg-white/40" />
        </div>
      </div>
    )
  }

  if (header === 'band') {
    return (
      <div className="px-3 pb-3 pt-3.5" style={{ background: accent }}>
        <div className="h-2 w-[55%] rounded-sm bg-white/95" />
        <div className="mt-1 h-1 w-[35%] rounded-sm bg-white/60" />
        <div className="mt-2.5 flex gap-1.5">
          <span className="h-0.5 w-6 rounded bg-white/50" />
          <span className="h-0.5 w-5 rounded bg-white/50" />
          <span className="h-0.5 w-7 rounded bg-white/50" />
        </div>
      </div>
    )
  }

  if (header === 'centered') {
    return (
      <div className="px-3 pb-2.5 pt-3.5 text-center">
        <div className="mx-auto h-2 w-[50%] rounded-sm bg-[#111827]" />
        <div className="mx-auto mt-1 h-1 w-[32%] rounded-sm" style={{ background: accent }} />
        <div className="mx-auto mt-1.5 flex justify-center gap-1.5">
          <span className="h-0.5 w-5 rounded bg-[#D1D5DB]" />
          <span className="h-0.5 w-4 rounded bg-[#D1D5DB]" />
          <span className="h-0.5 w-6 rounded bg-[#D1D5DB]" />
        </div>
        <div className="mx-auto mt-2 h-[2px] w-8 rounded" style={{ background: accent }} />
      </div>
    )
  }

  if (header === 'split') {
    return (
      <div className="flex items-start justify-between gap-2 px-3 pb-3 pt-3.5">
        <div>
          <div className="h-2 w-14 rounded-sm bg-[#111827]" />
          <div className="mt-1 h-1 w-10 rounded-sm" style={{ background: accent }} />
        </div>
        <div
          className="w-[42%] space-y-1 rounded p-1.5"
          style={{ background: `${accent}12`, border: `1px solid ${accent}22` }}
        >
          <div className="h-0.5 w-full rounded bg-[#9CA3AF]" />
          <div className="h-0.5 w-[80%] rounded bg-[#9CA3AF]" />
          <div className="h-0.5 w-[90%] rounded bg-[#9CA3AF]" />
        </div>
      </div>
    )
  }

  if (header === 'sidebar') {
    return (
      <div className="flex">
        <div className="w-1.5" style={{ background: accent }} />
        <div className="flex-1 px-3 pb-3 pt-3.5">
          <div className="h-2 w-[52%] rounded-sm bg-[#111827]" />
          <div className="mt-1 h-1 w-[32%] rounded-sm" style={{ background: accent }} />
          <div className="mt-2 flex gap-1.5">
            <span className="h-0.5 w-6 rounded bg-[#D1D5DB]" />
            <span className="h-0.5 w-5 rounded bg-[#D1D5DB]" />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="border-b px-3 pb-3 pt-3.5" style={{ borderColor: `${accent}30` }}>
      <div className="flex items-end justify-between gap-2">
        <div>
          <div className="h-2 w-14 rounded-sm bg-[#111827]" />
          <div className="mt-1 h-1 w-10 rounded-sm" style={{ background: accent }} />
        </div>
        <div className="space-y-1 text-right">
          <div className="ml-auto h-0.5 w-10 rounded bg-[#D1D5DB]" />
          <div className="ml-auto h-0.5 w-8 rounded bg-[#D1D5DB]" />
        </div>
      </div>
    </div>
  )
}

function ThumbSection({ label, accent, heading, serif }) {
  return (
    <div>
      <div className="flex items-center gap-1">
        {heading === 'accent-bar' && (
          <span className="h-1.5 w-[2px] rounded-full" style={{ background: accent }} />
        )}
        {heading === 'pill' ? (
          <span
            className="rounded-full px-1 py-[1px] text-[3.5px] font-bold uppercase tracking-[0.12em]"
            style={{ background: `${accent}18`, color: accent }}
          >
            {label}
          </span>
        ) : (
          <span
            className={`text-[4.5px] font-bold uppercase tracking-[0.14em] text-[#374151] ${serif ? 'font-serif' : ''}`}
          >
            {label}
          </span>
        )}
        {heading === 'line' && <span className="h-px flex-1 bg-[#E5E7EB]" />}
        {heading === 'serif' && (
          <span className="h-px flex-1" style={{ background: `${accent}30` }} />
        )}
      </div>
      {heading === 'underline' && (
        <div className="mt-0.5 h-[1.5px] w-4 rounded" style={{ background: accent }} />
      )}
      <div className="mt-1 space-y-0.5">
        <div className="h-0.5 w-full rounded bg-[#E5E7EB]" />
        <div className="h-0.5 w-[88%] rounded bg-[#E5E7EB]" />
        <div className="h-0.5 w-[70%] rounded bg-[#E5E7EB]" />
      </div>
    </div>
  )
}

export default function TemplateThumb({ template, className = '' }) {
  const labels = template.sectionOrder.map((id) => SECTION_LABELS[id]).slice(0, 3)
  const serif = template.font === 'serif'

  return (
    <div className={`h-full w-full overflow-hidden bg-white ${className}`}>
      <ThumbHeader header={template.header} accent={template.accent} />
      <div className="space-y-2 px-3 py-2.5">
        {labels.map((label) => (
          <ThumbSection
            key={label}
            label={label}
            accent={template.accent}
            heading={template.heading}
            serif={serif}
          />
        ))}
        <div className="flex flex-wrap gap-0.5 pt-0.5">
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className="h-1 w-4 rounded-full"
              style={{ background: `${template.accent}18` }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
