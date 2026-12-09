import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Sparkles,
  Wand2,
  Target,
  Gauge,
  Download,
  CheckCircle2,
  GripVertical,
  Plus,
  Trash2,
  ArrowLeft,
  Briefcase,
  GraduationCap,
  FolderGit2,
  User,
  Wrench,
  Loader2,
  RefreshCw,
  FileText,
  Mail,
  Phone,
  MapPin,
  Globe,
  Github,
  Linkedin,
  Zap,
  ChevronRight,
  X,
  Save,
  LayoutTemplate,
} from 'lucide-react'
import { ScoreRing, Chip } from '../components/ui'
import TemplateThumb from '../components/TemplateThumb'
import { RESUME_TEMPLATES, getTemplate } from '../utils/resumeTemplates'
import { ACTION_VERBS, computeAtsScore, computeJobMatch } from '../utils/resumeScoring'
import { getStorageItem, getStorageJSON, removeStorageItem, setStorageJSON } from '../utils/storage'
import { api } from '../lib/api'
import { trackActivity } from '../lib/activity'

const STORAGE_KEY = 'resume-data'

const INIT = {
  templateId: 'fresher',
  accent: '#7C5CFF',
  sectionOrder: ['summary', 'experience', 'projects', 'education', 'skills'],
  firstName: 'Alex',
  lastName: 'Morgan',
  title: 'Senior Product Designer',
  email: 'alex@example.com',
  phone: '+1 (415) 555-0132',
  location: 'San Francisco, CA',
  linkedin: 'linkedin.com/in/alexmorgan',
  github: 'github.com/alexmorgan',
  website: 'alexmorgan.design',
  summary:
    'Product designer with 7+ years crafting intuitive, high-impact experiences for consumer and enterprise products. Led design systems and cross-functional teams to ship features used by millions.',
  skills:
    'Product Strategy, Design Systems, Figma, Prototyping, User Research, Interaction Design, Accessibility, Data Analysis',
  certifications: 'Google UX Design Certificate, Nielsen Norman Group UX Certification',
  languages: 'English, Spanish',
  experience: [
    {
      company: 'Stripe',
      role: 'Lead Product Designer',
      startDate: 'Jan 2022',
      endDate: '',
      current: true,
      description:
        'Led redesign of the checkout experience, increasing conversion by 18% across 40M+ transactions.\nBuilt and scaled a design system adopted by 6 product teams, reducing design debt by 35%.',
    },
    {
      company: 'Figma',
      role: 'Product Designer',
      startDate: 'Jun 2019',
      endDate: 'Dec 2021',
      current: false,
      description:
        'Shipped collaborative prototyping tools used by 2M+ designers worldwide.\nPartnered with research to cut onboarding drop-off by 22%.',
    },
  ],
  education: [
    {
      institution: 'California College of the Arts',
      degree: 'BFA',
      field: 'Interaction Design',
      startYear: '2015',
      endYear: '2019',
      grade: 'Magna Cum Laude',
    },
  ],
  projects: [
    {
      name: 'Canvas',
      description:
        'An AI-assisted whiteboard for distributed product teams.\nGrew to 12k active users in the first quarter.',
      tech: 'React, TypeScript, Figma Plugin API',
      link: 'github.com/alexmorgan/canvas',
    },
    {
      name: 'Type Scale',
      description: 'Open-source typographic scale generator for design systems.',
      tech: 'Next.js, Tailwind, Vercel',
      link: 'github.com/alexmorgan/typescale',
    },
  ],
}

const ACCENTS = [
  { name: 'Violet', value: '#7C5CFF' },
  { name: 'Indigo', value: '#4F6BFF' },
  { name: 'Emerald', value: '#10B981' },
  { name: 'Rose', value: '#F43F5E' },
  { name: 'Amber', value: '#F59E0B' },
]

const TABS = [
  { id: 'personal', label: 'Personal', icon: User },
  { id: 'experience', label: 'Experience', icon: Briefcase },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
  { id: 'skills', label: 'Skills', icon: Wrench },
  { id: 'design', label: 'Design', icon: LayoutTemplate },
]

const SAMPLE_JD = `We're hiring a Senior Product Designer to lead end-to-end design for our developer platform. You'll own design systems, drive user research, and partner closely with engineering. Requirements: 5+ years product design experience, strong systems thinking, prototyping, accessibility, stakeholder management, and experience with data-informed design. Familiarity with AI products is a plus.`

/* ── Small field components ─────────────────────────────────── */
function Field({ label, value, onChange, placeholder, textarea, type = 'text' }) {
  return (
    <label className="block">
      {label && (
        <span className="mb-1.5 block text-[10px] font-semibold tracking-[0.12em] uppercase text-silver-2">
          {label}
        </span>
      )}
      {textarea ? (
        <textarea
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          rows={3}
          className="input-dark resize-y"
        />
      ) : (
        <input
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className="input-dark"
        />
      )}
    </label>
  )
}

function IconBtn({ children, onClick, title, tone = 'default' }) {
  const tones = {
    default: 'text-silver hover:text-white hover:bg-white/[0.06]',
    danger: 'text-red-400/70 hover:text-red-400 hover:bg-red-500/10',
    violet: 'text-violet-2 hover:text-white hover:bg-violet/15',
  }
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${tones[tone]}`}
    >
      {children}
    </button>
  )
}

function Editable({ value, onChange, className = '', placeholder = '' }) {
  const ref = useRef(null)
  useEffect(() => {
    if (ref.current && ref.current.innerText !== value) ref.current.innerText = value || ''
  }, [value])
  return (
    <div
      ref={ref}
      contentEditable
      suppressContentEditableWarning
      spellCheck={false}
      role="textbox"
      aria-label={placeholder || 'Editable text'}
      onBlur={(e) => onChange(e.currentTarget.innerText.trim())}
      className={`outline-none rounded-sm transition-all duration-150 hover:bg-[#7C5CFF]/[0.05] focus:bg-[#7C5CFF]/[0.07] focus:ring-1 focus:ring-[#7C5CFF]/40 ${className}`}
    />
  )
}

/* ── Section title ──────────────────────────────────────────── */
function SectionTitle({ title, accent, heading = 'line', serif = false }) {
  if (heading === 'pill') {
    return (
      <div className="mb-2 flex items-center gap-2">
        <span
          className="rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.16em]"
          style={{ backgroundColor: `${accent}18`, color: accent }}
        >
          {title}
        </span>
        <div className="h-px flex-1 bg-[#E5E7EB]" />
      </div>
    )
  }
  if (heading === 'accent-bar') {
    return (
      <div className="mb-2 flex items-center gap-2">
        <span className="h-3 w-[3px] rounded-full" style={{ backgroundColor: accent }} />
        <h2
          className={`text-[10px] font-bold uppercase tracking-[0.18em] text-[#111] ${serif ? 'font-serif' : ''}`}
        >
          {title}
        </h2>
        <div className="h-px flex-1 bg-[#E5E7EB]" />
      </div>
    )
  }
  if (heading === 'underline') {
    return (
      <div className="mb-2">
        <h2
          className={`text-[10px] font-bold uppercase tracking-[0.18em] text-[#111] ${serif ? 'font-serif' : ''}`}
        >
          {title}
        </h2>
        <div className="mt-1 h-[2px] w-8 rounded" style={{ backgroundColor: accent }} />
      </div>
    )
  }
  if (heading === 'serif') {
    return (
      <div className="mb-2 flex items-center gap-2">
        <h2 className="font-serif text-[13px] font-semibold text-[#111]">{title}</h2>
        <div className="h-px flex-1" style={{ backgroundColor: `${accent}40` }} />
      </div>
    )
  }
  return (
    <div className="mb-2 flex items-center gap-2">
      <h2
        className={`text-[10px] font-bold uppercase tracking-[0.18em] text-[#111] ${serif ? 'font-serif' : ''}`}
      >
        {title}
      </h2>
      <div className="h-px flex-1 bg-[#E5E7EB]" />
    </div>
  )
}

/* ── Section shell ──────────────────────────────────────────── */
function SectionShell({
  id,
  title,
  children,
  dragId,
  setDragId,
  overId,
  setOverId,
  onReorder,
  onSectionClick,
  accent,
  heading,
  serif,
}) {
  return (
    <section
      draggable
      onDragStart={(e) => {
        setDragId(id)
        e.dataTransfer.effectAllowed = 'move'
      }}
      onDragOver={(e) => {
        e.preventDefault()
        if (id !== dragId) setOverId(id)
      }}
      onDrop={(e) => {
        e.preventDefault()
        if (dragId && dragId !== id) onReorder(dragId, id)
        setDragId(null)
        setOverId(null)
      }}
      onDragEnd={() => {
        setDragId(null)
        setOverId(null)
      }}
      className={`group/section relative rounded-sm px-2 -mx-2 transition-all duration-200 ${overId === id && dragId !== id ? 'bg-[#7C5CFF]/[0.06] ring-1 ring-[#7C5CFF]/30' : ''} ${dragId === id ? 'opacity-50' : ''}`}
      onClick={() => onSectionClick(id)}
    >
      <div className="absolute -left-6 top-1 flex flex-col items-center gap-1 opacity-0 transition-opacity group-hover/section:opacity-100 print:hidden">
        <GripVertical size={14} className="cursor-grab text-[#C4C4CC]" />
      </div>
      <SectionTitle title={title} accent={accent} heading={heading} serif={serif} />
      {children}
    </section>
  )
}

/* ── Resume header ──────────────────────────────────────────── */
function ResumeHeader({ data, accent, template }) {
  const contacts = [
    { icon: <Mail size={9} />, value: data.email },
    { icon: <Phone size={9} />, value: data.phone },
    { icon: <MapPin size={9} />, value: data.location },
  ].filter((c) => c.value)

  const links = [
    { icon: <Linkedin size={9} />, value: data.linkedin },
    { icon: <Github size={9} />, value: data.github },
    { icon: <Globe size={9} />, value: data.website },
  ].filter((l) => l.value)

  const name = `${data.firstName} ${data.lastName}`.trim()
  const serif = template.font === 'serif'

  if (template.header === 'gradient') {
    return (
      <div
        className="px-9 pb-5 pt-8 text-white"
        style={{ background: `linear-gradient(135deg, ${accent} 0%, #312E81 100%)` }}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1
              className={`text-[27px] font-semibold leading-tight tracking-[-0.02em] ${serif ? 'font-serif' : ''}`}
            >
              {name}
            </h1>
            <p className="mt-0.5 text-[12.5px] font-medium text-white/80">{data.title}</p>
          </div>
          <div className="space-y-0.5 text-right text-[9.5px] leading-relaxed text-white/85">
            {contacts.map((c) => (
              <p key={c.value} className="inline-flex items-center gap-1">
                {c.icon} {c.value}
              </p>
            ))}
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-4 text-[9.5px] text-white/75">
          {links.map((l) => (
            <span key={l.value} className="inline-flex items-center gap-1">
              {l.icon} {l.value}
            </span>
          ))}
        </div>
      </div>
    )
  }

  if (template.header === 'band') {
    return (
      <div className="px-9 pb-5 pt-7" style={{ backgroundColor: accent }}>
        <h1
          className={`text-[26px] font-semibold leading-tight tracking-[-0.02em] text-white ${serif ? 'font-serif' : ''}`}
        >
          {name}
        </h1>
        <p className="mt-0.5 text-[12px] font-medium text-white/85">{data.title}</p>
        <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[9.5px] text-white/85">
          {contacts.map((c) => (
            <span key={c.value} className="inline-flex items-center gap-1">
              {c.icon} {c.value}
            </span>
          ))}
          {links.map((l) => (
            <span key={l.value} className="inline-flex items-center gap-1">
              {l.icon} {l.value}
            </span>
          ))}
        </div>
      </div>
    )
  }

  if (template.header === 'centered') {
    return (
      <div className="px-9 pb-4 pt-8 text-center">
        <h1
          className={`text-[28px] font-semibold leading-tight tracking-[-0.01em] text-[#111] ${serif ? 'font-serif' : ''}`}
        >
          {name}
        </h1>
        <p
          className="mt-1 text-[10.5px] font-semibold uppercase tracking-[0.18em]"
          style={{ color: accent }}
        >
          {data.title}
        </p>
        <div className="mt-2.5 flex flex-wrap justify-center gap-x-3 gap-y-1 text-[9.5px] text-[#6B7280]">
          {contacts.map((c) => (
            <span key={c.value} className="inline-flex items-center gap-1">
              {c.icon} {c.value}
            </span>
          ))}
          {links.map((l) => (
            <span key={l.value} className="inline-flex items-center gap-1">
              {l.icon} {l.value}
            </span>
          ))}
        </div>
        <div className="mx-auto mt-3 h-[2px] w-16 rounded" style={{ backgroundColor: accent }} />
      </div>
    )
  }

  if (template.header === 'split') {
    return (
      <div className="flex items-start justify-between gap-6 px-9 pb-5 pt-8">
        <div>
          <div className="mb-3 h-1 w-10 rounded" style={{ backgroundColor: accent }} />
          <h1
            className={`text-[27px] font-semibold leading-tight tracking-[-0.02em] text-[#111] ${serif ? 'font-serif' : ''}`}
          >
            {name}
          </h1>
          <p className="mt-1 text-[12px] font-medium text-[#6B7280]">{data.title}</p>
          {links.length > 0 && (
            <div className="mt-3 flex flex-col gap-0.5 text-[9.5px] text-[#6B7280]">
              {links.map((l) => (
                <span key={l.value} className="inline-flex items-center gap-1">
                  {l.icon} {l.value}
                </span>
              ))}
            </div>
          )}
        </div>
        <div
          className="min-w-[180px] rounded-lg p-3 text-right text-[9px] leading-relaxed text-[#4B5563]"
          style={{ backgroundColor: `${accent}0F`, border: `1px solid ${accent}22` }}
        >
          <p
            className="mb-1 text-[8px] font-bold uppercase tracking-[0.16em]"
            style={{ color: accent }}
          >
            Contact
          </p>
          {contacts.map((c) => (
            <p key={c.value} className="inline-flex items-center gap-1">
              {c.icon} {c.value}
            </p>
          ))}
        </div>
      </div>
    )
  }

  if (template.header === 'sidebar') {
    return (
      <div className="flex">
        <div className="w-[10px] flex-shrink-0" style={{ backgroundColor: accent }} />
        <div className="flex-1 px-8 pb-5 pt-8">
          <h1
            className={`text-[27px] font-semibold leading-tight tracking-[-0.02em] text-[#111] ${serif ? 'font-serif' : ''}`}
          >
            {name}
          </h1>
          <p className="mt-0.5 text-[12px] font-medium" style={{ color: accent }}>
            {data.title}
          </p>
          <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[9.5px] text-[#6B7280]">
            {contacts.map((c) => (
              <span key={c.value} className="inline-flex items-center gap-1">
                {c.icon} {c.value}
              </span>
            ))}
            {links.map((l) => (
              <span key={l.value} className="inline-flex items-center gap-1">
                {l.icon} {l.value}
              </span>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div
      className="flex items-end justify-between gap-4 border-b px-9 pb-4 pt-8"
      style={{ borderColor: `${accent}30` }}
    >
      <div>
        <h1
          className={`text-[27px] font-semibold leading-tight tracking-[-0.02em] text-[#111] ${serif ? 'font-serif' : ''}`}
        >
          {name}
        </h1>
        <p className="mt-0.5 text-[12px] font-medium" style={{ color: accent }}>
          {data.title}
        </p>
      </div>
      <div className="space-y-0.5 text-right text-[9.5px] leading-relaxed text-[#6B7280]">
        {contacts.map((c) => (
          <p key={c.value} className="inline-flex items-center gap-1">
            {c.icon} {c.value}
          </p>
        ))}
        {links.map((l) => (
          <p key={l.value} className="inline-flex items-center gap-1">
            {l.icon} {l.value}
          </p>
        ))}
      </div>
    </div>
  )
}

/* ── Resume paper ───────────────────────────────────────────── */
function ResumePaper({ data, accent, order, template, onReorder, onInline, onSectionClick }) {
  const arrFromCSV = (s) =>
    s
      .split(',')
      .map((x) => x.trim())
      .filter(Boolean)
  const [dragId, setDragId] = useState(null)
  const [overId, setOverId] = useState(null)

  const dragProps = {
    dragId,
    setDragId,
    overId,
    setOverId,
    onReorder,
    onSectionClick,
    accent,
    heading: template.heading,
    serif: template.font === 'serif',
  }

  const sections = {
    summary: (
      <section
        key="summary"
        className="group/section relative"
        onClick={() => onSectionClick('personal')}
      >
        <SectionTitle
          title="Summary"
          accent={accent}
          heading={template.heading}
          serif={template.font === 'serif'}
        />
        <Editable
          value={data.summary}
          onChange={(v) => onInline('summary', v)}
          className="text-[11.5px] leading-[1.65] text-[#4B5563]"
          placeholder="Summary"
        />
      </section>
    ),
    experience: (
      <SectionShell id="experience" title="Experience" {...dragProps}>
        <div className="space-y-4">
          {data.experience.map((exp, i) => (
            <div key={i} className="group/item">
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-[12px] font-semibold text-[#111]">
                  {exp.role} <span className="font-normal text-[#6B7280]">· {exp.company}</span>
                </p>
                <p className="flex-shrink-0 text-[9.5px] text-[#9CA3AF]">
                  {exp.startDate}
                  {exp.endDate ? ` — ${exp.endDate}` : exp.current ? ' — Present' : ''}
                </p>
              </div>
              <ul className="mt-1 space-y-0.5">
                {exp.description
                  .split('\n')
                  .filter(Boolean)
                  .map((line, j) => (
                    <li key={j} className="flex gap-1.5 text-[11px] leading-[1.6] text-[#4B5563]">
                      <span
                        className="mt-[6px] h-[3px] w-[3px] flex-shrink-0 rounded-full"
                        style={{ backgroundColor: accent }}
                      />
                      <Editable
                        value={line.replace(/^[-•]\s*/, '')}
                        onChange={(v) => {
                          const lines = exp.description.split('\n')
                          lines[j] = v
                          onInline('experience', lines.join('\n'), i)
                        }}
                        className="flex-1"
                      />
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </div>
      </SectionShell>
    ),
    projects: (
      <SectionShell id="projects" title="Projects" {...dragProps}>
        <div className="space-y-3">
          {data.projects.map((p, i) => (
            <div key={i}>
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-[12px] font-semibold text-[#111]">{p.name}</p>
                {p.link && <p className="flex-shrink-0 text-[9.5px] text-[#9CA3AF]">{p.link}</p>}
              </div>
              <ul className="mt-1 space-y-0.5">
                {p.description
                  .split('\n')
                  .filter(Boolean)
                  .map((line, j) => (
                    <li key={j} className="flex gap-1.5 text-[11px] leading-[1.6] text-[#4B5563]">
                      <span
                        className="mt-[6px] h-[3px] w-[3px] flex-shrink-0 rounded-full"
                        style={{ backgroundColor: accent }}
                      />
                      <span>{line.replace(/^[-•]\s*/, '')}</span>
                    </li>
                  ))}
              </ul>
              {p.tech && (
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {arrFromCSV(p.tech).map((t) => (
                    <span
                      key={t}
                      className="rounded border border-[#E5E7EB] bg-[#F9FAFB] px-1.5 py-0.5 text-[8.5px] font-medium text-[#6B7280]"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </SectionShell>
    ),
    education: (
      <SectionShell id="education" title="Education" {...dragProps}>
        <div className="space-y-2">
          {data.education.map((edu, i) => (
            <div key={i} className="flex items-baseline justify-between gap-2">
              <div>
                <p className="text-[12px] font-semibold text-[#111]">
                  {edu.degree} {edu.field && `in ${edu.field}`}
                </p>
                <p className="text-[10.5px] text-[#6B7280]">
                  {edu.institution}
                  {edu.grade && ` · ${edu.grade}`}
                </p>
              </div>
              <p className="flex-shrink-0 text-[9.5px] text-[#9CA3AF]">
                {edu.startYear}
                {edu.endYear ? ` — ${edu.endYear}` : ''}
              </p>
            </div>
          ))}
        </div>
      </SectionShell>
    ),
    skills: (
      <SectionShell id="skills" title="Skills & Certifications" {...dragProps}>
        <div className="flex flex-wrap gap-1.5">
          {arrFromCSV(data.skills).map((s) => (
            <span
              key={s}
              className="rounded-full px-2 py-0.5 text-[9.5px] font-medium"
              style={{ backgroundColor: `${accent}14`, color: accent }}
            >
              {s}
            </span>
          ))}
        </div>
        {data.certifications && (
          <div className="mt-2 space-y-0.5">
            {arrFromCSV(data.certifications).map((c) => (
              <p key={c} className="flex items-center gap-1.5 text-[10.5px] text-[#4B5563]">
                <span className="text-[8px]" style={{ color: accent }}>
                  ●
                </span>
                {c}
              </p>
            ))}
          </div>
        )}
      </SectionShell>
    ),
  }

  return (
    <div
      id="resume-preview"
      className="resume-paper mx-auto w-full max-w-[720px] bg-white text-[#111]"
      style={{
        fontFamily:
          template.font === 'serif'
            ? "'Newsreader', Georgia, serif"
            : "'Outfit', ui-sans-serif, sans-serif",
      }}
    >
      <ResumeHeader data={data} accent={accent} template={template} />

      <div
        className={`space-y-4 py-5 ${template.header === 'sidebar' ? 'px-9 pl-[50px]' : 'px-9'}`}
      >
        {order.map((id) => sections[id])}
        {!order.includes('summary') && sections.summary}
      </div>
    </div>
  )
}

/* ── Main component ─────────────────────────────────────────── */
function loadInitialData() {
  const saved = getStorageJSON(STORAGE_KEY, null)
  const base = saved && typeof saved === 'object' ? { ...INIT, ...saved } : { ...INIT }

  // Template selection is stored as a plain string from the landing page.
  const pendingTemplateId = getStorageJSON('resume-template', null)
  const rawPending =
    typeof pendingTemplateId === 'string' ? pendingTemplateId : getStorageItem('resume-template')
  const pendingTemplate =
    typeof rawPending === 'string' ? RESUME_TEMPLATES.find((t) => t.id === rawPending) : null
  if (pendingTemplate) {
    return {
      ...base,
      templateId: pendingTemplate.id,
      accent: pendingTemplate.accent,
      sectionOrder: pendingTemplate.sectionOrder,
    }
  }

  const template = getTemplate(base.templateId)
  return {
    ...base,
    templateId: template.id,
    accent: base.accent || template.accent,
    sectionOrder:
      Array.isArray(base.sectionOrder) && base.sectionOrder.length
        ? base.sectionOrder
        : template.sectionOrder,
  }
}

export default function ResumeBuilder() {
  const navigate = useNavigate()
  const [data, setData] = useState(loadInitialData)
  const [activeTab, setActiveTab] = useState('personal')
  const [panelTab, setPanelTab] = useState('ats')
  const [downloading, setDownloading] = useState(false)
  const [jobDescription, setJobDescription] = useState(SAMPLE_JD)
  const [analyzed, setAnalyzed] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [aiLoading, setAiLoading] = useState('')
  const [mobilePanel, setMobilePanel] = useState(false)

  const template = getTemplate(data.templateId)
  const accent = data.accent || template.accent
  const sectionOrder = data.sectionOrder || template.sectionOrder
  const setAccent = (value) => setData((p) => ({ ...p, accent: value }))
  const applyTemplate = (t) =>
    setData((p) => ({ ...p, templateId: t.id, accent: t.accent, sectionOrder: t.sectionOrder }))

  useEffect(() => {
    setStorageJSON(STORAGE_KEY, data)
  }, [data])

  useEffect(() => {
    // Delay cleanup so StrictMode/dev remounts don't drop template selection before it is applied.
    const id = window.setTimeout(() => removeStorageItem('resume-template'), 0)
    return () => window.clearTimeout(id)
  }, [])

  const ats = useMemo(() => computeAtsScore(data), [data])
  const match = useMemo(() => computeJobMatch(data, jobDescription), [data, jobDescription])

  const set = (field) => (e) => setData((p) => ({ ...p, [field]: e.target.value }))

  const setInline = (field, value, idx) => {
    setData((p) => {
      if (field === 'experience') {
        const arr = [...p.experience]
        arr[idx] = { ...arr[idx], description: value }
        return { ...p, experience: arr }
      }
      return { ...p, [field]: value }
    })
  }

  const addExp = () =>
    setData((p) => ({
      ...p,
      experience: [
        ...p.experience,
        { company: '', role: '', startDate: '', endDate: '', current: false, description: '' },
      ],
    }))
  const updExp = (i, f) => (e) =>
    setData((p) => {
      const a = [...p.experience]
      a[i] = { ...a[i], [f]: e.target.value }
      return { ...p, experience: a }
    })
  const remExp = (i) =>
    setData((p) => ({ ...p, experience: p.experience.filter((_, idx) => idx !== i) }))

  const addEdu = () =>
    setData((p) => ({
      ...p,
      education: [
        ...p.education,
        { institution: '', degree: '', field: '', startYear: '', endYear: '', grade: '' },
      ],
    }))
  const updEdu = (i, f) => (e) =>
    setData((p) => {
      const a = [...p.education]
      a[i] = { ...a[i], [f]: e.target.value }
      return { ...p, education: a }
    })
  const remEdu = (i) =>
    setData((p) => ({ ...p, education: p.education.filter((_, idx) => idx !== i) }))

  const addProj = () =>
    setData((p) => ({
      ...p,
      projects: [...p.projects, { name: '', description: '', tech: '', link: '' }],
    }))
  const updProj = (i, f) => (e) =>
    setData((p) => {
      const a = [...p.projects]
      a[i] = { ...a[i], [f]: e.target.value }
      return { ...p, projects: a }
    })
  const remProj = (i) =>
    setData((p) => ({ ...p, projects: p.projects.filter((_, idx) => idx !== i) }))

  const reorder = (from, to) => {
    setData((p) => {
      const arr = [...(p.sectionOrder || sectionOrder)]
      const fi = arr.indexOf(from)
      const ti = arr.indexOf(to)
      if (fi === -1 || ti === -1) return p
      arr.splice(fi, 1)
      arr.splice(ti, 0, from)
      return { ...p, sectionOrder: arr }
    })
  }

  const analyze = () => {
    setAnalyzing(true)
    setTimeout(() => {
      setAnalyzing(false)
      setAnalyzed(true)
      trackActivity('resume.job_match_analyzed')
    }, 900)
  }

  const tailor = () => {
    const missing = match.missing.slice(0, 8)
    if (!missing.length) return
    setData((p) => ({
      ...p,
      skills: `${p.skills}, ${missing.map((m) => m.charAt(0).toUpperCase() + m.slice(1)).join(', ')}`,
    }))
    setAnalyzed(true)
    trackActivity('resume.tailored_keywords', { count: missing.length })
  }

  const aiActions = {
    summary: async () => {
      setAiLoading('summary')
      const fallback = `${data.title} with a track record of shipping high-impact products. Combines systems thinking with hands-on craft to lead cross-functional teams from discovery to launch. Known for turning ambiguous problems into clear, measurable outcomes.`
      try {
        const response = await api.enhance({
          text: data.summary,
          action: 'summary',
          section: 'summary',
        })
        const improved = typeof response?.result === 'string' ? response.result.trim() : ''
        setData((p) => ({ ...p, summary: improved || fallback }))
        trackActivity('ai.summary_rewrite', { usedFallback: !improved })
      } catch {
        await new Promise((r) => setTimeout(r, 700))
        setData((p) => ({ ...p, summary: fallback }))
        trackActivity('ai.summary_rewrite_failed', { fallback: true })
      } finally {
        setAiLoading('')
      }
    },
    experience: () => {
      setAiLoading('experience')
      setTimeout(() => {
        setData((p) => ({
          ...p,
          experience: p.experience.map((exp, i) => ({
            ...exp,
            description: exp.description
              .split('\n')
              .filter(Boolean)
              .map((line, j) => {
                const clean = line.replace(/^[-•]\s*/, '').replace(/[.!?]+$/, '')
                return `${ACTION_VERBS[(i + j) % ACTION_VERBS.length]} ${clean.charAt(0).toLowerCase() + clean.slice(1)}, driving measurable business impact.`
              })
              .join('\n'),
          })),
        }))
        setAiLoading('')
        trackActivity('ai.experience_rewrite', { count: data.experience.length })
      }, 1300)
    },
    keywords: async () => {
      setAiLoading('keywords')
      let picks = [
        'stakeholder management',
        'accessibility',
        'data-informed design',
        'design systems',
        'prototyping',
      ]
      try {
        const response = await api.enhance({
          text: jobDescription || data.skills,
          action: 'keywords',
          section: 'skills',
          jobDescription,
        })
        const parsed = (response?.result || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
          .slice(0, 8)
        if (parsed.length) picks = parsed
      } catch {
        await new Promise((r) => setTimeout(r, 500))
      }
      setData((p) => ({
        ...p,
        skills: `${p.skills}, ${picks.map((m) => m.charAt(0).toUpperCase() + m.slice(1)).join(', ')}`,
      }))
      trackActivity('ai.keywords_suggested', { count: picks.length })
      setAiLoading('')
    },
  }

  const downloadPDF = () => {
    setDownloading(true)
    const preview = document.getElementById('resume-preview')
    if (!preview) {
      setDownloading(false)
      return
    }
    const printWindow = window.open('', '_blank')
    if (!printWindow) {
      window.alert('Pop-up blocked. Allow pop-ups for this site to download the PDF.')
      setDownloading(false)
      return
    }
    const styles = Array.from(document.querySelectorAll('link[rel="stylesheet"], style'))
      .map((node) => node.outerHTML)
      .join('\n')
    printWindow.document.write(`
      <html><head><base href="${window.location.origin}"><title>${data.firstName} ${data.lastName} - Resume</title>${styles}
      <style>*{margin:0;padding:0;box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact;}
      body{background:#fff;}@page{margin:0;size:A4;} #resume-preview{width:720px!important;box-shadow:none!important;}
      @media print{body{-webkit-print-color-adjust:exact;}}</style></head>
      <body>${preview.outerHTML}</body></html>`)
    printWindow.document.close()
    setTimeout(() => {
      printWindow.print()
      printWindow.close()
      setDownloading(false)
      trackActivity('resume.export_pdf', { templateId: data.templateId })
    }, 900)
  }

  const panel = (
    <div className="space-y-4">
      <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] bg-gradient-to-r from-violet/[0.09] via-violet/[0.03] to-transparent px-4 py-3">
          <button onClick={() => setPanelTab('ats')} className="flex items-center gap-3 text-left">
            <ScoreRing
              value={ats.score}
              size={46}
              stroke={4}
              color={ats.score >= 85 ? '#34D399' : '#8B5CF6'}
            >
              <span className="text-[12px] font-semibold text-white">{ats.score}</span>
            </ScoreRing>
            <span>
              <span className="block text-[11.5px] font-semibold text-white">ATS score</span>
              <span className="block text-[9.5px] text-silver">Live resume health</span>
            </span>
          </button>
          <Chip tone={ats.score >= 85 ? 'green' : ats.score >= 70 ? 'violet' : 'amber'}>
            {ats.score >= 85 ? 'Excellent' : ats.score >= 70 ? 'Good' : 'Improve'}
          </Chip>
        </div>

        <div className="flex items-center gap-1 border-b border-white/[0.07] p-1.5">
          {[
            { id: 'ats', label: 'ATS', icon: Gauge },
            { id: 'match', label: 'Job match', icon: Target },
            { id: 'write', label: 'Write', icon: Wand2 },
          ].map((t) => {
            const Icon = t.icon
            return (
              <button
                key={t.id}
                onClick={() => setPanelTab(t.id)}
                className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-[11px] font-semibold transition-colors ${panelTab === t.id ? 'bg-white/[0.08] text-white' : 'text-silver hover:text-white'}`}
              >
                <Icon size={12} /> {t.label}
              </button>
            )
          })}
        </div>

        <div className="p-5">
          {panelTab === 'ats' && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-[13px] font-semibold text-white">Resume score</p>
                  <p className="text-[10.5px] text-silver mt-0.5">Updated in real time</p>
                </div>
                <Chip tone={ats.score >= 85 ? 'green' : ats.score >= 70 ? 'violet' : 'amber'}>
                  {ats.score >= 85 ? 'Excellent' : ats.score >= 70 ? 'Good' : 'Improve'}
                </Chip>
              </div>
              <div className="flex justify-center py-2">
                <ScoreRing
                  value={ats.score}
                  size={124}
                  stroke={8}
                  color={ats.score >= 85 ? '#34D399' : '#8B5CF6'}
                >
                  <div className="text-center">
                    <span className="block text-[30px] font-semibold leading-none text-white">
                      {ats.score}
                    </span>
                    <span className="text-[9px] uppercase tracking-[0.15em] text-silver-2">
                      / 100
                    </span>
                  </div>
                </ScoreRing>
              </div>
              <div className="mt-5 space-y-3">
                {ats.breakdown.map((b) => (
                  <div key={b.label}>
                    <div className="flex items-center justify-between text-[10.5px] mb-1.5">
                      <span className="text-silver">{b.label}</span>
                      <span className="text-white font-medium">{Math.round(b.val)}%</span>
                    </div>
                    <div className="h-1 rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-violet to-violet-2 transition-all duration-700"
                        style={{ width: `${Math.min(b.val, 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-5 rounded-xl border border-violet/20 bg-violet/[0.07] p-3.5">
                <div className="flex items-center gap-1.5 mb-1.5">
                  <Sparkles size={12} className="text-violet-2" />
                  <p className="text-[11px] font-semibold text-white">Top fix</p>
                </div>
                <p className="text-[11px] leading-relaxed text-[#D4D4D8]">
                  {ats.quantified < 3
                    ? 'Add measurable outcomes to at least 3 bullets to boost impact.'
                    : 'Strong resume. Tailor keywords to each role before applying.'}
                </p>
              </div>
            </div>
          )}

          {panelTab === 'match' && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-[13px] font-semibold text-white">Job description</p>
                <button
                  onClick={() => {
                    setJobDescription(SAMPLE_JD)
                    setAnalyzed(false)
                  }}
                  className="text-[10px] font-medium text-violet-2 hover:text-white transition-colors"
                >
                  Use sample
                </button>
              </div>
              <textarea
                value={jobDescription}
                onChange={(e) => {
                  setJobDescription(e.target.value)
                  setAnalyzed(false)
                }}
                rows={4}
                className="input-dark resize-y text-[12px]"
                placeholder="Paste a job description…"
              />
              <button
                onClick={analyze}
                disabled={analyzing || !jobDescription.trim()}
                className="mt-3 w-full btn-violet justify-center !py-2.5 !text-[12px] disabled:opacity-50"
              >
                {analyzing ? (
                  <>
                    <Loader2 size={13} className="animate-spin" /> Analyzing…
                  </>
                ) : (
                  <>
                    <Target size={13} /> Analyze match
                  </>
                )}
              </button>

              {analyzed && (
                <div className="mt-4">
                  <div className="flex items-center gap-4 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
                    <ScoreRing
                      value={match.pct}
                      size={64}
                      stroke={6}
                      color={match.pct >= 75 ? '#34D399' : '#FBBF24'}
                    >
                      <span className="text-[14px] font-semibold text-white">{match.pct}%</span>
                    </ScoreRing>
                    <div>
                      <p className="text-[12px] font-semibold text-white">
                        {match.pct >= 75 ? 'Strong match' : 'Room to improve'}
                      </p>
                      <p className="text-[10.5px] text-silver mt-0.5">
                        {match.matched.length} of {match.matched.length + match.missing.length}{' '}
                        keywords matched
                      </p>
                    </div>
                  </div>

                  {match.missing.length > 0 && (
                    <>
                      <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.14em] text-silver-2 mb-2">
                        Missing keywords
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {match.missing.slice(0, 8).map((k) => (
                          <span
                            key={k}
                            className="rounded-full border border-amber-500/25 bg-amber-500/10 px-2 py-0.5 text-[9.5px] font-medium text-amber-400"
                          >
                            + {k}
                          </span>
                        ))}
                      </div>
                      <button
                        onClick={tailor}
                        className="mt-3 w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-violet/30 bg-violet/10 py-2 text-[11px] font-semibold text-violet-2 hover:bg-violet/20 transition-colors"
                      >
                        <Zap size={12} /> Add keywords to resume
                      </button>
                    </>
                  )}

                  {match.matched.length > 0 && (
                    <>
                      <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.14em] text-silver-2 mb-2">
                        Matched
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {match.matched.slice(0, 8).map((k) => (
                          <span
                            key={k}
                            className="inline-flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[9.5px] font-medium text-emerald-400"
                          >
                            <CheckCircle2 size={9} /> {k}
                          </span>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          )}

          {panelTab === 'write' && (
            <div>
              <p className="text-[13px] font-semibold text-white">AI writing assistant</p>
              <p className="text-[10.5px] text-silver mt-0.5 mb-4">
                Rewrite and sharpen sections in one click.
              </p>
              <div className="space-y-2.5">
                {[
                  {
                    id: 'summary',
                    title: 'Rewrite my summary',
                    desc: 'Punchier, more confident tone.',
                    icon: Sparkles,
                  },
                  {
                    id: 'experience',
                    title: 'Sharpen experience bullets',
                    desc: 'Lead with action verbs and impact.',
                    icon: Wand2,
                  },
                  {
                    id: 'keywords',
                    title: 'Suggest missing keywords',
                    desc: 'Align with your target roles.',
                    icon: Target,
                  },
                ].map((a) => {
                  const Icon = a.icon
                  return (
                    <button
                      key={a.id}
                      onClick={aiActions[a.id]}
                      disabled={!!aiLoading}
                      className="group w-full rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5 text-left transition-all hover:border-violet/30 hover:bg-violet/[0.05] disabled:opacity-60"
                    >
                      <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet/10 text-violet-2">
                          {aiLoading === a.id ? (
                            <Loader2 size={13} className="animate-spin" />
                          ) : (
                            <Icon size={13} />
                          )}
                        </span>
                        <div className="flex-1">
                          <p className="text-[12px] font-medium text-white">{a.title}</p>
                          <p className="text-[10px] text-silver mt-0.5">{a.desc}</p>
                        </div>
                        <ChevronRight
                          size={14}
                          className="text-silver-2 transition-transform group-hover:translate-x-0.5"
                        />
                      </div>
                    </button>
                  )
                })}
              </div>

              {aiLoading && (
                <div className="mt-4 flex items-center gap-2 rounded-xl border border-violet/20 bg-violet/[0.07] p-3 text-[11px] text-violet-2">
                  <Loader2 size={13} className="animate-spin" /> Generating suggestions…
                </div>
              )}

              <div className="mt-4 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5">
                <div className="flex items-center justify-between mb-1.5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-silver-2">
                    Live summary
                  </p>
                  <button
                    onClick={aiActions.summary}
                    className="text-[10px] text-violet-2 hover:text-white transition-colors inline-flex items-center gap-1"
                  >
                    <RefreshCw size={10} /> Rewrite
                  </button>
                </div>
                <p className="text-[11px] leading-relaxed text-[#D4D4D8] line-clamp-4">
                  {data.summary}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5">
        <p className="text-[12px] font-semibold text-white mb-1">Accent color</p>
        <p className="text-[10.5px] text-silver mb-3">Applied to headings and highlights.</p>
        <div className="flex items-center gap-2.5">
          {ACCENTS.map((c) => (
            <button
              key={c.value}
              onClick={() => setAccent(c.value)}
              title={c.name}
              className={`h-7 w-7 rounded-full transition-transform ${accent === c.value ? 'scale-110 ring-2 ring-white/70 ring-offset-2 ring-offset-[#141418]' : 'hover:scale-105'}`}
              style={{ backgroundColor: c.value }}
            />
          ))}
          <label className="relative ml-1 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-white/15 text-silver hover:text-white transition-colors">
            <Plus size={13} />
            <input
              type="color"
              value={accent}
              onChange={(e) => setAccent(e.target.value)}
              className="absolute inset-0 cursor-pointer opacity-0"
              title="Custom color"
            />
          </label>
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#0A0A0C] text-[#F5F5F7]">
      {/* Top bar */}
      <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#0A0A0C]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-[64px] max-w-[1600px] items-center justify-between gap-4 px-4 md:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/dashboard')}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-silver hover:text-white hover:bg-white/[0.06] transition-colors"
              title="Back to dashboard"
            >
              <ArrowLeft size={17} />
            </button>
            <div className="h-6 w-px bg-white/10" />
            <div>
              <div className="flex items-center gap-2">
                <p className="text-[13px] font-medium text-white">
                  {data.firstName} {data.lastName} — Resume
                </p>
                <span className="hidden sm:inline-flex items-center gap-1 text-[10px] text-emerald-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Saved locally
                </span>
              </div>
              <p className="text-[10.5px] text-silver-2">
                Draft · {template.name} template · ATS optimized
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setActiveTab('design')
                setMobilePanel(false)
                document
                  .getElementById('editor-panel')
                  ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-[11px] font-semibold text-silver hover:text-white hover:border-white/20 transition-colors"
              title="Change template"
            >
              <LayoutTemplate size={13} /> <span className="hidden sm:inline">Templates</span>
            </button>
            <button
              onClick={() => setMobilePanel(true)}
              className="xl:hidden inline-flex items-center gap-1.5 rounded-lg border border-violet/30 bg-violet/10 px-3 py-2 text-[11px] font-semibold text-violet-2"
            >
              <Sparkles size={13} /> AI
            </button>
            <button
              onClick={() => {
                setPanelTab('ats')
                setMobilePanel(true)
              }}
              title="ATS score"
              className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-2 hover:border-violet/30 hover:bg-violet/[0.06] transition-colors"
            >
              <Gauge size={13} className={ats.score >= 85 ? 'text-emerald-400' : 'text-violet-2'} />
              <span className="hidden sm:inline text-[11px] text-silver">ATS</span>
              <span className="text-[12px] font-semibold text-white">{ats.score}</span>
            </button>
            <button
              onClick={downloadPDF}
              disabled={downloading}
              className="btn-primary !py-2.5 !px-4 !text-[12px] disabled:opacity-60"
            >
              <Download size={14} /> {downloading ? 'Opening…' : 'Download'}
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1600px] px-4 pb-16 pt-5 md:px-6">
        <div className="grid gap-4 xl:grid-cols-[330px_minmax(0,1fr)_330px] 2xl:grid-cols-[360px_minmax(0,1fr)_360px] xl:gap-5">
          {/* Editor */}
          <div
            id="editor-panel"
            className="scroll-mt-24 xl:sticky xl:top-[84px] xl:max-h-[calc(100vh-100px)] xl:overflow-y-auto xl:pr-1"
          >
            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] overflow-hidden">
              <div className="flex gap-1 overflow-x-auto border-b border-white/[0.07] p-2">
                {TABS.map((t) => {
                  const Icon = t.icon
                  return (
                    <button
                      key={t.id}
                      onClick={() => setActiveTab(t.id)}
                      className={`inline-flex flex-shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-[11px] font-semibold transition-colors ${activeTab === t.id ? 'bg-white/[0.08] text-white' : 'text-silver hover:text-white hover:bg-white/[0.03]'}`}
                    >
                      <Icon size={12} /> {t.label}
                    </button>
                  )
                })}
              </div>

              <div className="p-5 space-y-4">
                {activeTab === 'personal' && (
                  <>
                    <div className="grid grid-cols-2 gap-3">
                      <Field
                        label="First name"
                        value={data.firstName}
                        onChange={set('firstName')}
                      />
                      <Field label="Last name" value={data.lastName} onChange={set('lastName')} />
                    </div>
                    <Field label="Professional title" value={data.title} onChange={set('title')} />
                    <Field label="Email" value={data.email} onChange={set('email')} type="email" />
                    <div className="grid grid-cols-2 gap-3">
                      <Field label="Phone" value={data.phone} onChange={set('phone')} />
                      <Field label="Location" value={data.location} onChange={set('location')} />
                    </div>
                    <Field label="LinkedIn" value={data.linkedin} onChange={set('linkedin')} />
                    <div className="grid grid-cols-2 gap-3">
                      <Field label="GitHub" value={data.github} onChange={set('github')} />
                      <Field label="Website" value={data.website} onChange={set('website')} />
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[10px] font-semibold tracking-[0.12em] uppercase text-silver-2">
                          Summary
                        </span>
                        <button
                          onClick={aiActions.summary}
                          disabled={!!aiLoading}
                          className="inline-flex items-center gap-1 text-[10px] font-medium text-violet-2 hover:text-white transition-colors"
                        >
                          {aiLoading === 'summary' ? (
                            <Loader2 size={10} className="animate-spin" />
                          ) : (
                            <Sparkles size={10} />
                          )}{' '}
                          AI rewrite
                        </button>
                      </div>
                      <textarea
                        value={data.summary}
                        onChange={set('summary')}
                        rows={4}
                        className="input-dark resize-y"
                      />
                    </div>
                  </>
                )}

                {activeTab === 'experience' && (
                  <>
                    {data.experience.map((exp, i) => (
                      <div
                        key={i}
                        className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-violet-2">
                            Role {i + 1}
                          </span>
                          <IconBtn onClick={() => remExp(i)} title="Remove" tone="danger">
                            <Trash2 size={13} />
                          </IconBtn>
                        </div>
                        <Field
                          label="Company"
                          value={exp.company}
                          onChange={updExp(i, 'company')}
                        />
                        <Field label="Role" value={exp.role} onChange={updExp(i, 'role')} />
                        <div className="grid grid-cols-2 gap-3">
                          <Field
                            label="Start"
                            value={exp.startDate}
                            onChange={updExp(i, 'startDate')}
                          />
                          <Field label="End" value={exp.endDate} onChange={updExp(i, 'endDate')} />
                        </div>
                        <Field
                          label="Achievements (one per line)"
                          value={exp.description}
                          onChange={updExp(i, 'description')}
                          textarea
                        />
                      </div>
                    ))}
                    <button
                      onClick={addExp}
                      className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-violet-2 hover:text-white transition-colors"
                    >
                      <Plus size={13} /> Add role
                    </button>
                    <button
                      onClick={aiActions.experience}
                      disabled={!!aiLoading}
                      className="ml-4 inline-flex items-center gap-1.5 text-[11px] font-semibold text-silver hover:text-white transition-colors"
                    >
                      {aiLoading === 'experience' ? (
                        <Loader2 size={12} className="animate-spin" />
                      ) : (
                        <Sparkles size={12} />
                      )}{' '}
                      AI rewrite bullets
                    </button>
                  </>
                )}

                {activeTab === 'education' && (
                  <>
                    {data.education.map((edu, i) => (
                      <div
                        key={i}
                        className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-violet-2">
                            Education {i + 1}
                          </span>
                          <IconBtn onClick={() => remEdu(i)} title="Remove" tone="danger">
                            <Trash2 size={13} />
                          </IconBtn>
                        </div>
                        <Field
                          label="Institution"
                          value={edu.institution}
                          onChange={updEdu(i, 'institution')}
                        />
                        <div className="grid grid-cols-2 gap-3">
                          <Field label="Degree" value={edu.degree} onChange={updEdu(i, 'degree')} />
                          <Field label="Field" value={edu.field} onChange={updEdu(i, 'field')} />
                        </div>
                        <div className="grid grid-cols-3 gap-3">
                          <Field
                            label="Start"
                            value={edu.startYear}
                            onChange={updEdu(i, 'startYear')}
                          />
                          <Field label="End" value={edu.endYear} onChange={updEdu(i, 'endYear')} />
                          <Field label="Grade" value={edu.grade} onChange={updEdu(i, 'grade')} />
                        </div>
                      </div>
                    ))}
                    <button
                      onClick={addEdu}
                      className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-violet-2 hover:text-white transition-colors"
                    >
                      <Plus size={13} /> Add education
                    </button>
                  </>
                )}

                {activeTab === 'projects' && (
                  <>
                    {data.projects.map((p, i) => (
                      <div
                        key={i}
                        className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-violet-2">
                            Project {i + 1}
                          </span>
                          <IconBtn onClick={() => remProj(i)} title="Remove" tone="danger">
                            <Trash2 size={13} />
                          </IconBtn>
                        </div>
                        <Field label="Name" value={p.name} onChange={updProj(i, 'name')} />
                        <Field
                          label="Description (one per line)"
                          value={p.description}
                          onChange={updProj(i, 'description')}
                          textarea
                        />
                        <Field label="Tech stack" value={p.tech} onChange={updProj(i, 'tech')} />
                        <Field label="Link" value={p.link} onChange={updProj(i, 'link')} />
                      </div>
                    ))}
                    <button
                      onClick={addProj}
                      className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-violet-2 hover:text-white transition-colors"
                    >
                      <Plus size={13} /> Add project
                    </button>
                  </>
                )}

                {activeTab === 'skills' && (
                  <>
                    <Field
                      label="Skills (comma separated)"
                      value={data.skills}
                      onChange={set('skills')}
                      textarea
                    />
                    <Field
                      label="Certifications"
                      value={data.certifications}
                      onChange={set('certifications')}
                      textarea
                    />
                    <Field label="Languages" value={data.languages} onChange={set('languages')} />
                    <button
                      onClick={aiActions.keywords}
                      disabled={!!aiLoading}
                      className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-violet-2 hover:text-white transition-colors"
                    >
                      {aiLoading === 'keywords' ? (
                        <Loader2 size={12} className="animate-spin" />
                      ) : (
                        <Sparkles size={12} />
                      )}{' '}
                      Suggest missing keywords
                    </button>
                  </>
                )}

                {activeTab === 'design' && (
                  <>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-[12px] font-semibold text-white">Resume templates</p>
                        <p className="text-[10.5px] text-silver mt-0.5">
                          {RESUME_TEMPLATES.length} designs · content stays intact
                        </p>
                      </div>
                      <span className="rounded-full border border-violet/25 bg-violet/10 px-2 py-0.5 text-[9.5px] font-semibold text-violet-2">
                        {template.name}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      {RESUME_TEMPLATES.map((t) => {
                        const active = data.templateId === t.id
                        return (
                          <button
                            key={t.id}
                            onClick={() => applyTemplate(t)}
                            className={`group overflow-hidden rounded-xl border text-left transition-all duration-200 ${active ? 'border-violet/60 ring-1 ring-violet/40 shadow-[0_10px_30px_rgba(139,92,246,0.18)]' : 'border-white/[0.08] hover:-translate-y-0.5 hover:border-white/20'}`}
                          >
                            <div className="aspect-[3/4] overflow-hidden bg-white">
                              <TemplateThumb
                                template={t}
                                className="transition-transform duration-300 group-hover:scale-[1.02]"
                              />
                            </div>
                            <div className="flex items-center justify-between gap-1 bg-[#141418] px-2.5 py-2">
                              <div className="min-w-0">
                                <p className="truncate text-[10.5px] font-semibold text-white">
                                  {t.name}
                                </p>
                                <p className="truncate text-[8.5px] text-silver-2">{t.tagline}</p>
                              </div>
                              {active && (
                                <CheckCircle2 size={12} className="flex-shrink-0 text-violet-2" />
                              )}
                            </div>
                          </button>
                        )
                      })}
                    </div>

                    <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5">
                      <div className="mb-2 flex items-center justify-between">
                        <p className="text-[10.5px] font-semibold text-white">Accent color</p>
                        <button
                          onClick={() => setAccent(template.accent)}
                          className="text-[9.5px] font-medium text-violet-2 hover:text-white transition-colors"
                        >
                          Reset to template
                        </button>
                      </div>
                      <div className="flex items-center gap-2.5">
                        {ACCENTS.map((c) => (
                          <button
                            key={c.value}
                            onClick={() => setAccent(c.value)}
                            title={c.name}
                            className={`h-6 w-6 rounded-full transition-transform ${accent === c.value ? 'scale-110 ring-2 ring-white/70 ring-offset-2 ring-offset-[#141418]' : 'hover:scale-105'}`}
                            style={{ backgroundColor: c.value }}
                          />
                        ))}
                        <label className="relative ml-1 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-white/15 text-silver hover:text-white transition-colors">
                          <Plus size={12} />
                          <input
                            type="color"
                            value={accent}
                            onChange={(e) => setAccent(e.target.value)}
                            className="absolute inset-0 cursor-pointer opacity-0"
                            title="Custom color"
                          />
                        </label>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5">
              <div className="flex items-center gap-2 text-[10.5px] text-silver">
                <Save size={12} className="text-emerald-400" />
                Changes are saved locally.{' '}
                <span className="text-white">Drag sections in the preview</span> to reorder.
              </div>
            </div>
          </div>

          {/* Preview */}
          <div className="min-w-0">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FileText size={14} className="text-violet-2" />
                <p className="text-[12px] font-medium text-white">Live preview</p>
                <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[9.5px] font-medium text-silver">
                  {template.name}
                </span>
                <span className="hidden md:inline text-[10px] text-silver-2">
                  Click text to edit inline
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${ats.score >= 85 ? 'border-emerald-500/25 bg-emerald-500/10 text-emerald-400' : 'border-violet/25 bg-violet/10 text-violet-2'}`}
                >
                  <Gauge size={10} /> ATS {ats.score}
                </span>
                <div className="flex items-center gap-1.5">
                  {ACCENTS.slice(0, 5).map((c) => (
                    <button
                      key={c.value}
                      onClick={() => setAccent(c.value)}
                      className={`h-3.5 w-3.5 rounded-full transition-transform ${accent === c.value ? 'scale-125 ring-1 ring-white/80' : ''}`}
                      style={{ backgroundColor: c.value }}
                      title={c.name}
                    />
                  ))}
                </div>
              </div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-gradient-to-b from-[#191920] to-[#121216] p-2 sm:p-3 md:p-5">
              <div className="mx-auto w-full max-w-[720px] overflow-hidden rounded-sm shadow-[0_30px_90px_rgba(0,0,0,0.55)]">
                <ResumePaper
                  data={data}
                  accent={accent}
                  order={sectionOrder}
                  template={template}
                  onReorder={reorder}
                  onInline={setInline}
                  onSectionClick={(id) => {
                    if (id === 'summary') setActiveTab('personal')
                    else if (id === 'skills') setActiveTab('skills')
                    else if (id === 'education') setActiveTab('education')
                    else if (id === 'projects') setActiveTab('projects')
                    else setActiveTab('experience')
                  }}
                />
              </div>
            </div>
          </div>

          {/* AI panel desktop */}
          <div className="hidden xl:block xl:sticky xl:top-[84px] xl:max-h-[calc(100vh-100px)] xl:overflow-y-auto xl:pl-1">
            {panel}
          </div>
        </div>

        {/* AI panel mobile drawer */}
        {mobilePanel && (
          <div className="fixed inset-0 z-50 xl:hidden">
            <div
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setMobilePanel(false)}
            />
            <div className="absolute right-0 top-0 h-full w-full max-w-md overflow-y-auto border-l border-white/10 bg-[#0D0D10] p-4">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-[13px] font-semibold text-white">AI assistant</p>
                <IconBtn onClick={() => setMobilePanel(false)} title="Close">
                  <X size={16} />
                </IconBtn>
              </div>
              {panel}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
