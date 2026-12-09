import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  FileText,
  Plus,
  TrendingUp,
  Target,
  Clock,
  Sparkles,
  MoreHorizontal,
  Download,
  Pencil,
  BarChart3,
  Briefcase,
  CheckCircle2,
  ArrowUpRight,
  Search,
} from 'lucide-react'
import { Reveal, Ambient, ScoreRing, Sparkline, Chip } from '../components/ui'
import { api, getToken } from '../lib/api'

const resumes = [
  {
    id: 1,
    name: 'Product Designer Resume',
    role: 'Senior Product Designer',
    updated: '2 hours ago',
    score: 92,
    status: 'Ready',
    accent: '#8B5CF6',
  },
  {
    id: 2,
    name: 'Frontend Engineer Resume',
    role: 'Frontend Engineer · React',
    updated: 'Yesterday',
    score: 86,
    status: 'Optimizing',
    accent: '#6366F1',
  },
  {
    id: 3,
    name: 'Marketing Manager Resume',
    role: 'Growth Marketing Manager',
    updated: '3 days ago',
    score: 74,
    status: 'Draft',
    accent: '#A78BFA',
  },
]

const defaultActivity = [
  {
    icon: Sparkles,
    color: 'text-violet-2 bg-violet/10',
    title: 'AI rewrote your summary',
    meta: 'Sample activity · 2h ago',
  },
  {
    icon: Target,
    color: 'text-emerald-400 bg-emerald-500/10',
    title: 'Job match analyzed',
    meta: 'Sample activity · 5h ago',
  },
  {
    icon: Download,
    color: 'text-sky-400 bg-sky-500/10',
    title: 'Exported PDF',
    meta: 'Sample activity · Yesterday',
  },
  {
    icon: CheckCircle2,
    color: 'text-emerald-400 bg-emerald-500/10',
    title: 'ATS score improved',
    meta: 'Sample activity · 2 days ago',
  },
]

const ACTION_LABELS = {
  'page.viewed': { icon: FileText, color: 'text-sky-400 bg-sky-500/10', title: 'Viewed a page' },
  'user.login': {
    icon: CheckCircle2,
    color: 'text-emerald-400 bg-emerald-500/10',
    title: 'Signed in',
  },
  'user.login_failed': {
    icon: Clock,
    color: 'text-amber-400 bg-amber-500/10',
    title: 'Failed sign-in attempt',
  },
  'user.registered': {
    icon: CheckCircle2,
    color: 'text-emerald-400 bg-emerald-500/10',
    title: 'Account created',
  },
  'user.me_viewed': {
    icon: FileText,
    color: 'text-sky-400 bg-sky-500/10',
    title: 'Profile checked',
  },
  'resume.created': {
    icon: FileText,
    color: 'text-violet-2 bg-violet/10',
    title: 'Created a resume',
  },
  'resume.updated': {
    icon: Pencil,
    color: 'text-violet-2 bg-violet/10',
    title: 'Updated a resume',
  },
  'resume.deleted': {
    icon: FileText,
    color: 'text-amber-400 bg-amber-500/10',
    title: 'Deleted a resume',
  },
  'resume.viewed': {
    icon: FileText,
    color: 'text-sky-400 bg-sky-500/10',
    title: 'Viewed a resume',
  },
  'resume.listed': {
    icon: FileText,
    color: 'text-sky-400 bg-sky-500/10',
    title: 'Loaded resume list',
  },
  'resume.export_pdf': {
    icon: Download,
    color: 'text-sky-400 bg-sky-500/10',
    title: 'Exported resume PDF',
  },
  'resume.job_match_analyzed': {
    icon: Target,
    color: 'text-emerald-400 bg-emerald-500/10',
    title: 'Analyzed job match',
  },
  'resume.tailored_keywords': {
    icon: Sparkles,
    color: 'text-violet-2 bg-violet/10',
    title: 'Tailored keywords',
  },
  'resume.template_changed': {
    icon: FileText,
    color: 'text-violet-2 bg-violet/10',
    title: 'Changed template',
  },
  'ai.summary_rewrite': {
    icon: Sparkles,
    color: 'text-violet-2 bg-violet/10',
    title: 'AI rewrote summary',
  },
  'ai.experience_rewrite': {
    icon: Sparkles,
    color: 'text-violet-2 bg-violet/10',
    title: 'AI rewrote experience',
  },
  'ai.keywords_suggested': {
    icon: Sparkles,
    color: 'text-violet-2 bg-violet/10',
    title: 'AI suggested keywords',
  },
  'ai.enhance': {
    icon: Sparkles,
    color: 'text-violet-2 bg-violet/10',
    title: 'Used AI enhancement',
  },
  'ai.enhance_failed': {
    icon: Clock,
    color: 'text-amber-400 bg-amber-500/10',
    title: 'AI enhancement failed',
  },
}

function formatActivityTime(value) {
  if (!value) return 'Just now'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Just now'
  const diff = Date.now() - date.getTime()
  const min = Math.floor(diff / 60000)
  if (min < 1) return 'Just now'
  if (min < 60) return `${min}m ago`
  const hr = Math.floor(min / 60)
  if (hr < 24) return `${hr}h ago`
  const day = Math.floor(hr / 24)
  return `${day}d ago`
}

const suggestions = [
  {
    title: 'Add measurable impact to 2 bullets',
    impact: '+6 pts',
    tone: 'violet',
    desc: 'Recruiters and ATS both favor quantified outcomes.',
  },
  {
    title: 'Missing keyword: "Stakeholder management"',
    impact: '+3 pts',
    tone: 'amber',
    desc: 'Found in 4 jobs you recently viewed.',
  },
  {
    title: 'Your summary is a bit long',
    impact: '+2 pts',
    tone: 'neutral',
    desc: 'Aim for 2–3 sentences for best readability.',
  },
]

const applications = [
  {
    company: 'Linear',
    role: 'Senior Product Designer',
    status: 'Interview',
    match: 91,
    tone: 'green',
  },
  { company: 'Figma', role: 'Product Designer', status: 'Applied', match: 86, tone: 'violet' },
  { company: 'Notion', role: 'Product Designer, AI', status: 'Saved', match: 79, tone: 'neutral' },
  { company: 'Vercel', role: 'Design Engineer', status: 'Applied', match: 72, tone: 'amber' },
]

export default function Dashboard() {
  const navigate = useNavigate()
  const [activity, setActivity] = useState(defaultActivity)
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
  const avgScore = useMemo(
    () => Math.round(resumes.reduce((a, r) => a + r.score, 0) / resumes.length),
    [],
  )

  useEffect(() => {
    let mounted = true
    async function loadActivity() {
      if (!getToken()) return
      try {
        const result = await api.listActivity(8)
        const logs = Array.isArray(result?.logs) ? result.logs : []
        if (!mounted || logs.length === 0) return
        setActivity(
          logs.map((log) => {
            const mapped = ACTION_LABELS[log.action] || {
              icon: Clock,
              color: 'text-silver bg-white/10',
              title: log.action,
            }
            const detail =
              log.details?.pathname || log.details?.templateId || log.details?.section || ''
            return {
              icon: mapped.icon,
              color: mapped.color,
              title: mapped.title,
              meta: detail
                ? `${detail} · ${formatActivityTime(log.createdAt)}`
                : formatActivityTime(log.createdAt),
            }
          }),
        )
      } catch {
        // Keep fallback activity when API/auth is unavailable.
      }
    }
    loadActivity()
    return () => {
      mounted = false
    }
  }, [])

  return (
    <div className="relative min-h-screen bg-[#0A0A0C] pt-24 pb-16">
      <Ambient variant="dashboard" />
      <div className="relative mx-auto max-w-7xl px-5 md:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <Reveal>
            <div>
              <p className="section-label">Dashboard</p>
              <h1 className="text-3xl md:text-4xl font-semibold tracking-[-0.04em] text-white">
                {greeting},{' '}
                <span className="font-serif italic font-normal text-violet-2">Alex.</span>
              </h1>
              <p className="mt-2 text-[15px] text-silver">
                Your resumes are performing well. Here’s what’s happening.
              </p>
            </div>
          </Reveal>
          <Reveal delay={100}>
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-silver">
                <Search size={15} />
                <input
                  placeholder="Search resumes..."
                  className="bg-transparent text-[13px] text-white placeholder:text-silver-2 outline-none w-44"
                />
              </div>
              <button onClick={() => navigate('/resume')} className="btn-violet">
                <Plus size={16} /> New resume
              </button>
            </div>
          </Reveal>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: 'Average ATS score',
              value: `${avgScore}`,
              suffix: '/100',
              icon: Target,
              delta: '+4 this week',
              color: '#8B5CF6',
              spark: [68, 72, 70, 75, 78, 81, 84],
            },
            {
              label: 'Resumes created',
              value: '3',
              suffix: '',
              icon: FileText,
              delta: '2 ready to send',
              color: '#A78BFA',
              spark: [1, 1, 2, 2, 2, 3, 3],
            },
            {
              label: 'Applications tracked',
              value: '12',
              suffix: '',
              icon: Briefcase,
              delta: '3 in interview',
              color: '#6366F1',
              spark: [3, 5, 6, 7, 9, 10, 12],
            },
            {
              label: 'Profile strength',
              value: '88',
              suffix: '%',
              icon: TrendingUp,
              delta: 'Top 15% of users',
              color: '#34D399',
              spark: [60, 65, 68, 74, 79, 83, 88],
            },
          ].map((s, i) => {
            const Icon = s.icon
            return (
              <Reveal key={s.label} delay={i * 70}>
                <div className="group rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 transition-all duration-300 hover:border-white/15 hover:bg-white/[0.04]">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[12px] font-medium text-silver">{s.label}</p>
                      <div className="mt-2 flex items-baseline gap-1">
                        <span className="text-[30px] font-semibold tracking-tight text-white">
                          {s.value}
                        </span>
                        <span className="text-[14px] text-silver-2">{s.suffix}</span>
                      </div>
                      <p className="mt-2 text-[11px] text-emerald-400 flex items-center gap-1">
                        <TrendingUp size={11} /> {s.delta}
                      </p>
                    </div>
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.04] text-violet-2 ring-1 ring-white/10">
                      <Icon size={18} />
                    </div>
                  </div>
                  <div className="mt-4 -mb-1 opacity-70 group-hover:opacity-100 transition-opacity">
                    <Sparkline data={s.spark} color={s.color} width={240} height={44} />
                  </div>
                </div>
              </Reveal>
            )
          })}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.65fr_1fr]">
          <Reveal delay={120}>
            <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] overflow-hidden">
              <div className="flex items-center justify-between gap-4 border-b border-white/[0.07] px-6 py-5">
                <div>
                  <h2 className="text-[16px] font-semibold text-white">Your resumes</h2>
                  <p className="text-[12px] text-silver mt-0.5">
                    Manage, edit, and export your documents.
                  </p>
                </div>
                <button
                  onClick={() => navigate('/resume')}
                  className="inline-flex items-center gap-1.5 text-[12px] font-medium text-violet-2 hover:text-white transition-colors"
                >
                  <Plus size={14} /> Create new
                </button>
              </div>
              <div className="divide-y divide-white/[0.06]">
                {resumes.map((r) => (
                  <div
                    key={r.id}
                    className="group flex flex-col sm:flex-row sm:items-center gap-4 px-6 py-5 hover:bg-white/[0.02] transition-colors"
                  >
                    <div className="flex items-center gap-4 flex-1 min-w-0">
                      <div className="relative h-16 w-12 flex-shrink-0 rounded-md border border-white/10 bg-[#FAFAFA] p-1.5 shadow-sm overflow-hidden">
                        <div className="h-1.5 w-7 rounded-sm bg-[#111] mb-1" />
                        <div className="h-[2px] w-8 rounded-full bg-[#D4D4D8] mb-1.5" />
                        <div className="space-y-1">
                          <div className="h-[2px] w-full rounded-full bg-[#E5E7EB]" />
                          <div className="h-[2px] w-full rounded-full bg-[#E5E7EB]" />
                          <div className="h-[2px] w-2/3 rounded-full bg-[#E5E7EB]" />
                        </div>
                        <div
                          className="absolute bottom-0 inset-x-0 h-1"
                          style={{ backgroundColor: r.accent }}
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-[14px] font-medium text-white truncate">{r.name}</p>
                          <Chip
                            tone={
                              r.status === 'Ready'
                                ? 'green'
                                : r.status === 'Optimizing'
                                  ? 'violet'
                                  : 'neutral'
                            }
                          >
                            {r.status}
                          </Chip>
                        </div>
                        <p className="text-[12px] text-silver mt-1 truncate">{r.role}</p>
                        <p className="text-[11px] text-silver-2 mt-1 flex items-center gap-1">
                          <Clock size={11} /> Updated {r.updated}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-5 sm:gap-6">
                      <div className="flex items-center gap-3">
                        <ScoreRing
                          value={r.score}
                          size={44}
                          stroke={4}
                          color={r.score >= 85 ? '#34D399' : r.score >= 75 ? '#A78BFA' : '#FBBF24'}
                        >
                          <span className="text-[10px] font-semibold text-white">{r.score}</span>
                        </ScoreRing>
                        <div className="hidden md:block">
                          <p className="text-[11px] text-silver">ATS score</p>
                          <p
                            className={`text-[12px] font-medium ${r.score >= 85 ? 'text-emerald-400' : r.score >= 75 ? 'text-violet-2' : 'text-amber-400'}`}
                          >
                            {r.score >= 85 ? 'Excellent' : r.score >= 75 ? 'Good' : 'Needs work'}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => navigate('/resume')}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-silver hover:text-white hover:bg-white/[0.06] transition-colors"
                          title="Preview"
                        >
                          <FileText size={16} />
                        </button>
                        <button
                          onClick={() => navigate('/resume')}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-silver hover:text-white hover:bg-white/[0.06] transition-colors"
                          title="Edit"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-silver hover:text-white hover:bg-white/[0.06] transition-colors"
                          title="More"
                        >
                          <MoreHorizontal size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          <Reveal delay={180}>
            <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-6 h-full">
              <div className="flex items-center gap-2 mb-1">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet/15 text-violet-2">
                  <Sparkles size={15} />
                </div>
                <h2 className="text-[16px] font-semibold text-white">AI recommendations</h2>
              </div>
              <p className="text-[12px] text-silver mt-2 mb-5">
                Quick wins to boost your resume score.
              </p>
              <div className="space-y-3">
                {suggestions.map((s) => (
                  <div
                    key={s.title}
                    className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4 hover:border-white/15 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-[13px] font-medium text-white leading-snug">{s.title}</p>
                      <span
                        className={`flex-shrink-0 text-[11px] font-semibold ${s.tone === 'violet' ? 'text-violet-2' : s.tone === 'amber' ? 'text-amber-400' : 'text-silver'}`}
                      >
                        {s.impact}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-silver">{s.desc}</p>
                  </div>
                ))}
              </div>
              <button
                onClick={() => navigate('/resume')}
                className="mt-5 w-full inline-flex items-center justify-center gap-2 rounded-xl border border-violet/30 bg-violet/[0.08] px-4 py-3 text-[13px] font-semibold text-violet-2 hover:bg-violet/[0.14] transition-colors"
              >
                Open AI editor <ArrowRight size={14} />
              </button>
            </div>
          </Reveal>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <Reveal delay={220}>
            <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] overflow-hidden">
              <div className="flex items-center justify-between gap-4 border-b border-white/[0.07] px-6 py-5">
                <div>
                  <h2 className="text-[16px] font-semibold text-white">Application tracker</h2>
                  <p className="text-[12px] text-silver mt-0.5">
                    Roles you’re targeting and their match.
                  </p>
                </div>
                <button className="text-[12px] font-medium text-silver hover:text-white transition-colors">
                  View all
                </button>
              </div>
              <div className="divide-y divide-white/[0.06]">
                {applications.map((a) => (
                  <div
                    key={a.company + a.role}
                    className="flex items-center gap-4 px-6 py-4 hover:bg-white/[0.02] transition-colors"
                  >
                    <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-white/[0.05] border border-white/[0.07] text-[13px] font-semibold text-white">
                      {a.company[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-medium text-white truncate">{a.role}</p>
                      <p className="text-[11px] text-silver">{a.company}</p>
                    </div>
                    <div className="hidden sm:block text-right mr-2">
                      <p className="text-[11px] text-silver-2">Match</p>
                      <p className="text-[13px] font-semibold text-white">{a.match}%</p>
                    </div>
                    <Chip tone={a.tone}>{a.status}</Chip>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          <Reveal delay={260}>
            <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-6">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-[16px] font-semibold text-white">Recent activity</h2>
                  <p className="text-[12px] text-silver mt-0.5">
                    Real user actions are stored in MongoDB when signed in.
                  </p>
                </div>
                <BarChart3 size={16} className="text-silver-2" />
              </div>
              <div className="space-y-5">
                {activity.map((a, i) => {
                  const Icon = a.icon
                  return (
                    <div key={`${a.title}-${i}`} className="flex gap-4">
                      <div
                        className={`mt-0.5 flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl ${a.color}`}
                      >
                        <Icon size={15} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[13px] text-[#E4E4E7] leading-snug">{a.title}</p>
                        <p className="text-[11px] text-silver-2 mt-1">{a.meta}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
              <div className="mt-6 rounded-xl border border-white/[0.06] bg-gradient-to-r from-violet/[0.08] to-transparent p-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-[13px] font-medium text-white">Activity logging enabled</p>
                  <p className="text-[11px] text-silver mt-0.5">
                    Auth, resume, AI, and page events are recorded.
                  </p>
                </div>
                <button className="flex-shrink-0 inline-flex items-center gap-1 text-[12px] font-medium text-violet-2 hover:text-white transition-colors">
                  View <ArrowUpRight size={14} />
                </button>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </div>
  )
}
