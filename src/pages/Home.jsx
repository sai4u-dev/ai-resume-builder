import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Sparkles,
  Target,
  FileText,
  Wand2,
  CheckCircle2,
  Star,
  MousePointerClick,
  ScanSearch,
  Gauge,
  LayoutTemplate,
  Download,
} from 'lucide-react'
import { RESUME_TEMPLATES } from '../utils/resumeTemplates'
import { Reveal, Ambient, SectionHeading, ScoreRing, Brand } from '../components/ui'
import TemplateThumb from '../components/TemplateThumb'
import { setStorageItem } from '../utils/storage'




/* ── Static data ─────────────────────────────────────────────── */
const logos = ['Stripe', 'Linear', 'Vercel', 'Notion', 'Figma', 'Spotify']

const features = [
  {
    icon: Wand2,
    title: 'AI writing that sounds like you',
    desc: 'Turn rough notes into sharp, recruiter-ready bullets. Our AI refines tone, impact, and clarity without the generic fluff.',
  },
  {
    icon: Target,
    title: 'ATS scoring that actually helps',
    desc: 'See exactly how your resume performs against applicant tracking systems, with concrete fixes you can apply in one click.',
  },
  {
    icon: ScanSearch,
    title: 'Job description matching',
    desc: 'Paste a job post and get a tailored match score, missing keywords, and suggestions to close the gap.',
  },
  {
    icon: LayoutTemplate,
    title: 'Precision-crafted templates',
    desc: 'Layouts designed by typographers and recruiters. Clean hierarchy, perfect spacing, zero clutter.',
  },
  {
    icon: MousePointerClick,
    title: 'Effortless editing',
    desc: 'Drag to reorder sections, edit inline, and watch your resume update in real time. No fiddly formatting.',
  },
  {
    icon: Download,
    title: 'Pixel-perfect export',
    desc: 'Export a crisp, print-ready PDF that looks identical to your preview. What you see is what you get.',
  },
]

const steps = [
  {
    num: '01',
    icon: LayoutTemplate,
    title: 'Pick a template',
    desc: 'Choose a layout built for your career stage — clean, confident, and recruiter-approved.',
  },
  {
    num: '02',
    icon: FileText,
    title: 'Tell your story',
    desc: 'Fill in guided sections with smart prompts. Our AI helps you phrase every achievement.',
  },
  {
    num: '03',
    icon: Sparkles,
    title: 'Ship with confidence',
    desc: 'Check your ATS score, tailor to the role, and download a resume that gets interviews.',
  },
]

const testimonials = [
  {
    quote:
      'I went from a messy doc to a polished resume in 20 minutes. Landed three interviews the first week.',
    name: 'Priya Sharma',
    role: 'Product Designer',
    initial: 'P',
  },
  {
    quote:
      'The ATS scoring is a game changer. I finally understood why my applications were disappearing.',
    name: 'Marcus Lee',
    role: 'Software Engineer',
    initial: 'M',
  },
  {
    quote:
      'It feels like a tool built by people who actually care about craft. Every detail is considered.',
    name: 'Elena Ruiz',
    role: 'Marketing Lead',
    initial: 'E',
  },
]

/* ── Interactive resume preview (hero) ───────────────────────── */
const previewTabs = [
  { id: 'preview', label: 'Preview', icon: FileText },
  { id: 'ats', label: 'ATS score', icon: Gauge },
  { id: 'match', label: 'Job match', icon: Target },
]

function HeroPreview() {
  const [tab, setTab] = useState('preview')
  const [scoreAnim, setScoreAnim] = useState(0)

  useEffect(() => {
    const t = setTimeout(() => setScoreAnim(tab === 'ats' ? 92 : tab === 'match' ? 86 : 92), 120)
    return () => clearTimeout(t)
  }, [tab])

  return (
    <div className="relative animate-fade-up delay-3">
      {/* glow behind */}
      <div
        className="absolute -inset-8 rounded-[32px] bg-gradient-to-b from-violet/20 via-violet/5 to-transparent blur-2xl"
        aria-hidden="true"
      />
      <div
        className="absolute -right-6 -top-6 h-40 w-40 rounded-full bg-violet/20 blur-[80px] animate-pulse-glow"
        aria-hidden="true"
      />
      <div
        className="absolute -bottom-10 -left-8 h-48 w-48 rounded-full bg-indigo-500/15 blur-[90px] animate-pulse-glow delay-4"
        aria-hidden="true"
      />

      <div className="relative rounded-[22px] border border-white/10 bg-[#141418]/80 p-2 shadow-[0_30px_100px_rgba(0,0,0,0.55)] backdrop-blur-xl">
        {/* Window chrome */}
        <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
          </div>
          <div className="flex items-center gap-1 rounded-lg bg-white/[0.04] p-1">
            {previewTabs.map((t) => {
              const Icon = t.icon
              const active = tab === t.id
              return (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[11px] font-medium transition-all duration-200 ${active ? 'bg-white/10 text-white shadow-sm' : 'text-silver hover:text-white'}`}
                >
                  <Icon size={12} />
                  <span className="hidden sm:inline">{t.label}</span>
                </button>
              )
            })}
          </div>
          <div className="hidden sm:flex items-center gap-1.5 text-[10px] text-silver">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Live
          </div>
        </div>

        <div className="grid gap-2 p-2 md:grid-cols-[1.1fr_0.9fr]">
          {/* Resume mock */}
          <div className="rounded-xl bg-[#FAFAFA] p-5 text-[#111] min-h-[420px] shadow-inner">
            <div className="flex items-start justify-between gap-4 border-b border-[#E5E7EB] pb-4">
              <div>
                <p className="font-serif text-[22px] tracking-tight text-[#111]">Alex Morgan</p>
                <p className="mt-0.5 text-[10px] font-medium tracking-[0.14em] uppercase text-[#6B7280]">
                  Senior Product Designer
                </p>
              </div>
              <div className="text-right text-[9px] leading-relaxed text-[#6B7280]">
                <p>alex@example.com</p>
                <p>San Francisco, CA</p>
                <p>linkedin.com/in/alexm</p>
              </div>
            </div>

            <div className="mt-4">
              <p className="text-[9px] font-bold tracking-[0.18em] uppercase text-[#111]">
                Experience
              </p>
              <div className="mt-2 space-y-3">
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-[11px] font-semibold text-[#111]">
                      Lead Product Designer{' '}
                      <span className="font-normal text-[#6B7280]">· Stripe</span>
                    </p>
                    <p className="text-[9px] text-[#9CA3AF]">2022 — Present</p>
                  </div>
                  <ul className="mt-1.5 space-y-1 text-[9.5px] leading-[1.55] text-[#4B5563]">
                    <li className="flex gap-1.5">
                      <span className="mt-[5px] h-1 w-1 flex-shrink-0 rounded-full bg-violet-500" />
                      Led redesign of checkout flow, increasing conversion by{' '}
                      <span className="font-semibold text-[#111]">18%</span>.
                    </li>
                    <li className="flex gap-1.5">
                      <span className="mt-[5px] h-1 w-1 flex-shrink-0 rounded-full bg-violet-500" />
                      Built a design system adopted by 6 product teams.
                    </li>
                  </ul>
                </div>
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-[11px] font-semibold text-[#111]">
                      Product Designer <span className="font-normal text-[#6B7280]">· Figma</span>
                    </p>
                    <p className="text-[9px] text-[#9CA3AF]">2019 — 2022</p>
                  </div>
                  <ul className="mt-1.5 space-y-1 text-[9.5px] leading-[1.55] text-[#4B5563]">
                    <li className="flex gap-1.5">
                      <span className="mt-[5px] h-1 w-1 flex-shrink-0 rounded-full bg-violet-500" />
                      Shipped collaborative prototyping used by 2M+ designers.
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-4">
              <div>
                <p className="text-[9px] font-bold tracking-[0.18em] uppercase text-[#111]">
                  Skills
                </p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {[
                    'Product Strategy',
                    'Figma',
                    'Prototyping',
                    'Design Systems',
                    'User Research',
                  ].map((s) => (
                    <span
                      key={s}
                      className="rounded border border-[#E5E7EB] bg-[#F9FAFB] px-1.5 py-0.5 text-[8.5px] text-[#374151]"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-[9px] font-bold tracking-[0.18em] uppercase text-[#111]">
                  Education
                </p>
                <p className="mt-2 text-[10px] font-semibold text-[#111]">
                  BFA, Interaction Design
                </p>
                <p className="text-[9px] text-[#6B7280]">California College of the Arts</p>
                <p className="text-[9px] text-[#9CA3AF]">2015 — 2019</p>
              </div>
            </div>
          </div>

          {/* Right panel - switches by tab */}
          <div className="flex flex-col gap-2">
            {tab === 'preview' && (
              <>
                <div className="rounded-xl border border-white/[0.07] bg-white/[0.03] p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] font-medium text-silver">ATS Score</p>
                    <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-400">
                      Excellent
                    </span>
                  </div>
                  <div className="mt-3 flex items-end gap-4">
                    <ScoreRing value={92} size={72} stroke={6}>
                      <span className="text-[16px] font-semibold text-white">92</span>
                    </ScoreRing>
                    <div className="flex-1 space-y-2 pb-1">
                      {[
                        ['Keywords', 96],
                        ['Formatting', 92],
                        ['Readability', 88],
                      ].map(([k, v]) => (
                        <div key={k}>
                          <div className="flex justify-between text-[9px] text-silver mb-1">
                            <span>{k}</span>
                            <span className="text-white">{v}</span>
                          </div>
                          <div className="h-1 rounded-full bg-white/10">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-violet to-violet-2"
                              style={{ width: `${v}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="rounded-xl border border-violet/20 bg-violet/[0.06] p-4 flex-1">
                  <div className="flex items-center gap-2">
                    <div className="flex h-6 w-6 items-center justify-center rounded-md bg-violet/20">
                      <Wand2 size={12} className="text-violet-2" />
                    </div>
                    <p className="text-[11px] font-semibold text-white">AI suggestion</p>
                  </div>
                  <p className="mt-3 text-[11px] leading-relaxed text-[#D4D4D8]">
                    Add a measurable outcome to your second bullet. For example:{' '}
                    <span className="text-violet-2">“reducing handoff time by 30%.”</span>
                  </p>
                  <div className="mt-4 flex gap-2">
                    <button className="rounded-md bg-violet px-3 py-1.5 text-[10px] font-semibold text-white hover:bg-violet-2 transition-colors">
                      Apply
                    </button>
                    <button className="rounded-md border border-white/10 px-3 py-1.5 text-[10px] font-medium text-silver hover:text-white transition-colors">
                      Dismiss
                    </button>
                  </div>
                </div>
                <div className="rounded-xl border border-white/[0.07] bg-white/[0.03] p-4">
                  <p className="text-[10px] font-medium text-silver mb-2">Job match</p>
                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-1.5 rounded-full bg-white/10">
                      <div className="h-full w-[86%] rounded-full bg-gradient-to-r from-emerald-500 to-emerald-400" />
                    </div>
                    <span className="text-[12px] font-semibold text-emerald-400">86%</span>
                  </div>
                  <p className="mt-2 text-[10px] text-silver">
                    Strong match for <span className="text-white">Senior Product Designer</span>
                  </p>
                </div>
              </>
            )}

            {tab === 'ats' && (
              <div className="rounded-xl border border-white/[0.07] bg-white/[0.03] p-5 flex-1 flex flex-col">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-[12px] font-semibold text-white">ATS Analysis</p>
                  <span className="text-[10px] text-emerald-400 font-medium">Updated just now</span>
                </div>
                <div className="flex items-center justify-center py-4">
                  <ScoreRing value={scoreAnim} size={120} stroke={8}>
                    <div className="text-center">
                      <span className="block text-2xl font-semibold text-white">{scoreAnim}</span>
                      <span className="text-[9px] uppercase tracking-wider text-silver">/ 100</span>
                    </div>
                  </ScoreRing>
                </div>
                <div className="mt-2 space-y-3">
                  {[
                    { label: 'Keyword optimization', val: 96, ok: true },
                    { label: 'Formatting & structure', val: 92, ok: true },
                    { label: 'Impact & metrics', val: 84, ok: true },
                    { label: 'Section completeness', val: 100, ok: true },
                  ].map((r) => (
                    <div key={r.label}>
                      <div className="flex items-center justify-between text-[10px] mb-1.5">
                        <span className="text-silver flex items-center gap-1.5">
                          <CheckCircle2 size={11} className="text-emerald-400" /> {r.label}
                        </span>
                        <span className="text-white font-medium">{r.val}%</span>
                      </div>
                      <div className="h-1 rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-violet to-emerald-400 transition-all duration-700"
                          style={{ width: `${r.val}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === 'match' && (
              <div className="rounded-xl border border-white/[0.07] bg-white/[0.03] p-5 flex-1 flex flex-col">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-[12px] font-semibold text-white">Job match</p>
                  <span className="text-[18px] font-semibold text-emerald-400">86%</span>
                </div>
                <p className="text-[10px] text-silver mb-4">
                  for <span className="text-white">Senior Product Designer at Linear</span>
                </p>
                <div className="h-1.5 rounded-full bg-white/10 mb-5">
                  <div className="h-full w-[86%] rounded-full bg-gradient-to-r from-emerald-500 to-emerald-300" />
                </div>
                <p className="text-[10px] font-semibold tracking-wider uppercase text-silver mb-2">
                  Matched keywords
                </p>
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {['Design systems', 'Figma', 'Prototyping', 'User research', 'Strategy'].map(
                    (k) => (
                      <span
                        key={k}
                        className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 text-[9px] text-emerald-400"
                      >
                        <CheckCircle2 size={9} /> {k}
                      </span>
                    ),
                  )}
                </div>
                <p className="text-[10px] font-semibold tracking-wider uppercase text-silver mb-2">
                  Missing keywords
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {['Stakeholder management', 'A/B testing', 'Accessibility'].map((k) => (
                    <span
                      key={k}
                      className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 text-[9px] text-amber-400"
                    >
                      + {k}
                    </span>
                  ))}
                </div>
                <div className="mt-auto pt-4">
                  <button className="w-full rounded-lg bg-white/[0.06] border border-white/10 py-2 text-[10px] font-semibold text-white hover:bg-white/10 transition-colors">
                    Tailor resume to this job
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ── Page ────────────────────────────────────────────────────── */
export default function Home() {
  const navigate = useNavigate()
  const [selectedTemplate, setSelectedTemplate] = useState(RESUME_TEMPLATES[0])

  function handleProceed() {
    if (!selectedTemplate) return
    setStorageItem('resume-template', selectedTemplate.id)
    navigate('/resume')
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0A0A0C] text-[#F5F5F7]">
      <Ambient variant="landing" />

      {/* ── HERO ─────────────────────────────────────────────── */}
      <section className="relative mx-auto max-w-7xl px-5 pt-32 pb-10 md:px-8 md:pt-40 lg:pt-44">
        <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
          <div className="max-w-2xl">
            <div className="animate-fade-up">
              <span className="inline-flex items-center gap-2 rounded-full border border-violet/25 bg-violet/[0.08] px-4 py-1.5 text-[11px] font-medium tracking-wide text-violet-2">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-violet-2 opacity-60" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-violet-2" />
                </span>
                The AI resume builder, reimagined
              </span>
            </div>

            <h1 className="mt-7 animate-fade-up delay-1 text-balance text-[42px] font-semibold leading-[1.06] tracking-[-0.045em] text-white sm:text-5xl md:text-6xl lg:text-[68px]">
              Your story,
              <span className="block font-serif italic font-normal tracking-[-0.02em] text-violet-2">
                {' '}
                beautifully told.
              </span>
            </h1>

            <p className="mt-7 max-w-lg animate-fade-up delay-2 text-[16px] leading-[1.75] text-silver md:text-[17px]">
              Craft a resume that feels unmistakably yours. Intelligent writing, real-time ATS
              scoring, and design that commands attention.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-4 animate-fade-up delay-3">
              <button
                onClick={() =>
                  document.getElementById('templates')?.scrollIntoView({ behavior: 'smooth' })
                }
                className="btn-primary"
              >
                Build your resume
                <ArrowRight size={16} />
              </button>
              <button onClick={() => navigate('/dashboard')} className="btn-secondary">
                View the dashboard
              </button>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4 animate-fade-up delay-4">
              <div className="flex items-center gap-3">
                <div className="flex -space-x-2">
                  {['P', 'M', 'E', 'J'].map((c, i) => (
                    <span
                      key={i}
                      className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#0A0A0C] bg-gradient-to-br from-violet/60 to-indigo-600/60 text-[10px] font-semibold text-white"
                      style={{ zIndex: 4 - i }}
                    >
                      {c}
                    </span>
                  ))}
                </div>
                <div>
                  <div className="flex items-center gap-0.5 text-amber-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={11} fill="currentColor" />
                    ))}
                  </div>
                  <p className="text-[11px] text-silver mt-0.5">Loved by 12,000+ job seekers</p>
                </div>
              </div>
              <div className="hidden sm:block h-8 w-px bg-white/10" />
              <div className="flex items-center gap-2 text-[12px] text-silver">
                <CheckCircle2 size={14} className="text-emerald-400" />
                <span>Free to start. No credit card.</span>
              </div>
            </div>
          </div>

          <HeroPreview />
        </div>
      </section>

      {/* ── LOGOS ────────────────────────────────────────────── */}
      <section className="relative border-y border-white/[0.06] bg-white/[0.015]">
        <div className="mx-auto max-w-7xl px-5 py-8 md:px-8">
          <p className="mb-5 text-center text-[11px] font-medium tracking-[0.2em] uppercase text-silver-2">
            Helping candidates land roles at
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4 md:gap-x-16">
            {logos.map((name) => (
              <span
                key={name}
                className="text-[15px] font-semibold tracking-tight text-white/25 hover:text-white/50 transition-colors duration-300 select-none"
              >
                {name}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ─────────────────────────────────────────── */}
      <section className="relative mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-32">
        <SectionHeading
          eyebrow="Why ResumeAI"
          title={
            <>
              Everything you need.{' '}
              <span className="font-serif italic font-normal text-violet-2">
                Nothing you don't.
              </span>
            </>
          }
          description="A resume builder that respects your time and your craft. Powerful AI, thoughtful design, and zero friction."
        />
        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => {
            const Icon = f.icon
            return (
              <Reveal key={f.title} delay={i * 70}>
                <div className="group relative h-full rounded-2xl border border-white/[0.07] bg-white/[0.025] p-7 transition-all duration-300 hover:-translate-y-1 hover:border-violet/25 hover:bg-white/[0.045]">
                  <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violet/0 to-transparent transition-all duration-300 group-hover:via-violet/60" />
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet/10 text-violet-2 ring-1 ring-violet/20 transition-all duration-300 group-hover:bg-violet/15 group-hover:shadow-[0_0_24px_rgba(139,92,246,0.2)]">
                    <Icon size={20} />
                  </div>
                  <h3 className="mt-5 text-[17px] font-semibold tracking-tight text-white">
                    {f.title}
                  </h3>
                  <p className="mt-2.5 text-[14px] leading-relaxed text-silver">{f.desc}</p>
                </div>
              </Reveal>
            )
          })}
        </div>
      </section>

      {/* ── HOW IT WORKS + TEMPLATES ─────────────────────────── */}
      <section id="templates" className="relative border-y border-white/[0.06] bg-[#0D0D10]">
        <div className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-32">
          <div className="grid gap-16 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12 items-start">
            <div>
              <SectionHeading
                align="left"
                eyebrow="How it works"
                title={
                  <>
                    From blank page to{' '}
                    <span className="font-serif italic font-normal text-violet-2">job-ready</span>{' '}
                    in minutes.
                  </>
                }
                description="Three simple steps. No learning curve, no formatting headaches."
              />
              <div className="mt-10 space-y-6">
                {steps.map((s, i) => {
                  const Icon = s.icon
                  return (
                    <Reveal key={s.num} delay={i * 100}>
                      <div className="flex gap-5">
                        <div className="flex flex-col items-center">
                          <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-violet-2">
                            <Icon size={18} />
                          </div>
                          {i < steps.length - 1 && (
                            <div className="mt-2 w-px flex-1 bg-gradient-to-b from-violet/30 to-transparent" />
                          )}
                        </div>
                        <div className="pb-6">
                          <p className="text-[10px] font-semibold tracking-[0.18em] text-violet-2/70 mb-1">
                            {s.num}
                          </p>
                          <h3 className="text-[16px] font-semibold text-white">{s.title}</h3>
                          <p className="mt-1.5 text-[14px] leading-relaxed text-silver">{s.desc}</p>
                        </div>
                      </div>
                    </Reveal>
                  )
                })}
              </div>
            </div>

            {/* Template picker */}
            <Reveal delay={150}>
              <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-6 md:p-8">
                <div className="flex items-end justify-between gap-4 mb-6">
                  <div>
                    <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-violet-2 mb-2">
                      Choose a template
                    </p>
                    <h3 className="text-2xl font-semibold tracking-tight text-white">
                      Start with a strong foundation.
                    </h3>
                  </div>
                  <span className="hidden sm:inline-flex text-[11px] text-silver">
                    {RESUME_TEMPLATES.length} templates
                  </span>
                </div>

                <div className="grid max-h-[420px] grid-cols-2 gap-3 overflow-y-auto pr-1 sm:grid-cols-3">
                  {RESUME_TEMPLATES.map((t) => {
                    const isSelected = selectedTemplate?.id === t.id
                    return (
                      <button
                        key={t.id}
                        onClick={() => setSelectedTemplate(t)}
                        className={`group relative overflow-hidden rounded-xl border text-left transition-all duration-300 ${isSelected ? 'border-violet/60 shadow-[0_0_0_1px_rgba(139,92,246,0.6),0_16px_40px_rgba(139,92,246,0.18)]' : 'border-white/[0.08] hover:-translate-y-1 hover:border-white/20'}`}
                      >
                        <div className="aspect-[3/4] overflow-hidden bg-white">
                          <TemplateThumb
                            template={t}
                            className="transition-transform duration-500 group-hover:scale-[1.03]"
                          />
                        </div>

                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0A0A0C] via-[#0A0A0C]/85 to-transparent p-3 pt-8">
                          <div className="flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <p className="truncate text-[12px] font-semibold text-white">
                                {t.name}
                              </p>
                              <p className="truncate text-[9.5px] text-silver">{t.tagline}</p>
                            </div>
                            {isSelected && (
                              <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-violet text-white">
                                <CheckCircle2 size={12} />
                              </span>
                            )}
                          </div>
                        </div>

                        {isSelected && (
                          <div className="pointer-events-none absolute inset-0 rounded-xl ring-2 ring-inset ring-violet/60" />
                        )}
                      </button>
                    )
                  })}
                </div>

                <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <button
                    onClick={handleProceed}
                    disabled={!selectedTemplate}
                    className="btn-violet flex-1 justify-center disabled:opacity-40 disabled:cursor-not-allowed disabled:transform-none"
                  >
                    Open editor with {selectedTemplate ? selectedTemplate.name : 'a template'}
                    <ArrowRight size={16} />
                  </button>
                  <p className="text-[11px] text-silver-2 text-center sm:text-left">
                    Free forever. No sign-up required.
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ─────────────────────────────────────── */}
      <section className="relative mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-32">
        <SectionHeading
          eyebrow="Loved by job seekers"
          title={
            <>
              Built for people who take their{' '}
              <span className="font-serif italic font-normal text-violet-2">next step</span>{' '}
              seriously.
            </>
          }
        />
        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {testimonials.map((t, i) => (
            <Reveal key={t.name} delay={i * 90}>
              <div className="h-full rounded-2xl border border-white/[0.07] bg-white/[0.025] p-7 transition-all duration-300 hover:border-white/15">
                <div className="flex items-center gap-1 text-amber-400 mb-5">
                  {[...Array(5)].map((_, j) => (
                    <Star key={j} size={13} fill="currentColor" />
                  ))}
                </div>
                <p className="text-[15px] leading-[1.75] text-[#D4D4D8]">“{t.quote}”</p>
                <div className="mt-7 flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-violet/50 to-indigo-600/50 text-[12px] font-semibold text-white">
                    {t.initial}
                  </div>
                  <div>
                    <p className="text-[13px] font-semibold text-white">{t.name}</p>
                    <p className="text-[11px] text-silver">{t.role}</p>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── FINAL CTA ────────────────────────────────────────── */}
      <section className="relative px-5 pb-24 md:px-8 md:pb-32">
        <Reveal>
          <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[28px] border border-violet/20 bg-gradient-to-b from-violet/[0.12] to-white/[0.02] px-8 py-16 text-center md:px-16 md:py-20">
            <div
              className="absolute -top-24 left-1/2 h-64 w-96 -translate-x-1/2 rounded-full bg-violet/25 blur-[100px]"
              aria-hidden="true"
            />
            <div className="relative">
              <p className="section-label justify-center">Ready when you are</p>
              <h2 className="mx-auto max-w-3xl text-balance text-3xl font-semibold tracking-[-0.04em] text-white sm:text-4xl md:text-5xl">
                Your next chapter{' '}
                <span className="font-serif italic font-normal text-violet-2">deserves</span> a
                better resume.
              </h2>
              <p className="mx-auto mt-5 max-w-xl text-[16px] leading-relaxed text-silver">
                Join thousands of candidates who turned their experience into offers. It takes less
                than 10 minutes.
              </p>
              <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
                <button
                  onClick={() =>
                    document.getElementById('templates')?.scrollIntoView({ behavior: 'smooth' })
                  }
                  className="btn-primary"
                >
                  Build your resume — free
                  <ArrowRight size={16} />
                </button>
                <button onClick={() => navigate('/resume')} className="btn-secondary">
                  Open the editor
                </button>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ── FOOTER ───────────────────────────────────────────── */}
      <footer className="relative border-t border-white/[0.07] px-5 py-10 md:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 md:flex-row">
          <Brand />
          <div className="flex flex-wrap items-center justify-center gap-x-7 gap-y-2 text-[13px] text-silver">
            <button
              onClick={() => navigate('/dashboard')}
              className="hover:text-white transition-colors"
            >
              Dashboard
            </button>
            <button
              onClick={() => navigate('/resume')}
              className="hover:text-white transition-colors"
            >
              Editor
            </button>
            <button
              onClick={() => navigate('/docs')}
              className="hover:text-white transition-colors"
            >
              Documentation
            </button>
            <a
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
              className="hover:text-white transition-colors"
            >
              GitHub
            </a>
          </div>
          <p className="text-[12px] text-silver-2">
            © {new Date().getFullYear()} ResumeAI. Crafted with care.
          </p>
        </div>
      </footer>
    </div>
  )
}
