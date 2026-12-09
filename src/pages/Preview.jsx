import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'
import PreviewWraper from '../components/PreviewWraper'
import { useEffect, useMemo, useState } from 'react'
import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { Ambient, ScoreRing, Reveal } from '../components/ui'
import { Download, Pencil, Sparkles, CheckCircle2, ArrowRight, Gauge, FileText, Target } from 'lucide-react'

function countAnswers(obj) {
  let filled = 0
  let total = 0
  const walk = (node) => {
    if (!node) return
    if (Array.isArray(node)) {
      node.forEach((item) => {
        if (item && typeof item === 'object' && 'answer' in item) {
          total += 1
          if (String(item.answer || '').replace(/<[^>]*>/g, '').trim()) filled += 1
        } else if (item && typeof item === 'object') walk(item)
      })
    } else if (typeof node === 'object') {
      Object.values(node).forEach(walk)
    }
  }
  walk(obj)
  return { filled, total }
}

function Preview() {
  const store = useSelector((state) => state.formData)
  const navigate = useNavigate()
  const [isDownloading, setIsDownloading] = useState(false)

  useEffect(() => {
    if ((!store || Object.keys(store).length === 0) && !localStorage.getItem('userData')) {
      navigate('/')
    }
  }, [store, navigate])

  const stats = useMemo(() => {
    const data = store && Object.keys(store).length ? store : (() => {
      try { return JSON.parse(localStorage.getItem('userData') || '{}') } catch { return {} }
    })()
    const { filled, total } = countAnswers(data)
    const completion = total ? Math.round((filled / total) * 100) : 0
    const hasObjective = !!data?.objective?.[0]?.answer
    const hasSkills = !!data?.skills
    const hasProjects = !!data?.projects
    const hasEducation = !!data?.education
    const ats = Math.min(96, 48 + (hasObjective ? 10 : 0) + (hasSkills ? 12 : 0) + (hasProjects ? 10 : 0) + (hasEducation ? 8 : 0) + Math.round(completion * 0.12))
    return { completion, ats, filled, total }
  }, [store])

  const handleDownload = () => {
    setIsDownloading(true)
    const input = document.getElementById('divToPrint')
    if (!input) { setIsDownloading(false); return }
    const previousBg = input.style.background
    const previousBgImage = input.style.backgroundImage
    input.style.background = 'white'
    input.style.backgroundImage = 'none'
    html2canvas(input, { scale: 3 }).then((canvas) => {
      const imgData = canvas.toDataURL('image/png')
      const pdf = new jsPDF('p', 'mm', 'a4')
      const imgProps = pdf.getImageProperties(imgData)
      const pdfWidth = pdf.internal.pageSize.getWidth()
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight)
      pdf.save('resume.pdf')
      input.style.background = previousBg
      input.style.backgroundImage = previousBgImage
      setTimeout(() => {
        setIsDownloading(false)
        navigate('/resume-success')
      }, 600)
    })
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0A0A0C] pt-24 pb-16">
      <Ambient variant="dashboard" />
      <div className="relative mx-auto max-w-7xl px-5 md:px-8">
        <Reveal>
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="section-label">Preview & optimize</p>
              <h1 className="text-3xl md:text-4xl font-semibold tracking-[-0.04em] text-white">
                One last look before <span className="font-serif italic font-normal text-violet-2">you go.</span>
              </h1>
              <p className="mt-2 text-[15px] text-silver">Review, refine, and export your polished resume.</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button onClick={() => navigate('/userDetails')} className="btn-secondary !py-3">
                <Pencil size={14} /> Edit details
              </button>
              <button onClick={handleDownload} disabled={isDownloading} className="btn-primary disabled:opacity-60">
                <Download size={15} /> {isDownloading ? 'Preparing…' : 'Download PDF'}
              </button>
            </div>
          </div>
        </Reveal>

        <div className="mt-10 grid items-start gap-6 xl:grid-cols-[1fr_340px]">
          <Reveal delay={80}>
            <PreviewWraper />
          </Reveal>

          <Reveal delay={140}>
            <div className="space-y-4 xl:sticky xl:top-24">
              {/* ATS card */}
              <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Gauge size={15} className="text-violet-2" />
                    <p className="text-[13px] font-semibold text-white">ATS readiness</p>
                  </div>
                  <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-400">
                    {stats.ats >= 85 ? 'Excellent' : stats.ats >= 70 ? 'Good' : 'Needs work'}
                  </span>
                </div>
                <div className="mt-4 flex items-center gap-5">
                  <ScoreRing value={stats.ats} size={88} stroke={7} color={stats.ats >= 85 ? '#34D399' : '#8B5CF6'}>
                    <div className="text-center">
                      <span className="block text-xl font-semibold text-white">{stats.ats}</span>
                      <span className="text-[8px] uppercase tracking-wider text-silver-2">/ 100</span>
                    </div>
                  </ScoreRing>
                  <div className="flex-1 space-y-2.5">
                    {[['Formatting', 96], ['Keywords', Math.min(98, 60 + stats.ats / 3)], ['Impact', stats.ats - 4]].map(([k, v]) => (
                      <div key={k}>
                        <div className="flex justify-between text-[10px] text-silver mb-1"><span>{k}</span><span className="text-white">{Math.round(v)}%</span></div>
                        <div className="h-1 rounded-full bg-white/10">
                          <div className="h-full rounded-full bg-gradient-to-r from-violet to-violet-2" style={{ width: `${Math.min(v, 100)}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Completion */}
              <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <FileText size={15} className="text-violet-2" />
                    <p className="text-[13px] font-semibold text-white">Profile completion</p>
                  </div>
                  <span className="text-[13px] font-semibold text-white">{stats.completion}%</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-violet to-emerald-400 transition-all duration-700" style={{ width: `${stats.completion}%` }} />
                </div>
                <p className="mt-3 text-[11px] text-silver">{stats.filled} of {stats.total} fields completed</p>
              </div>

              {/* AI tips */}
              <div className="rounded-2xl border border-violet/20 bg-violet/[0.06] p-5">
                <div className="flex items-center gap-2 mb-3">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet/20">
                    <Sparkles size={13} className="text-violet-2" />
                  </div>
                  <p className="text-[13px] font-semibold text-white">AI recommendations</p>
                </div>
                <div className="space-y-2.5">
                  {[
                    'Quantify 1–2 more achievements for stronger impact.',
                    'Add 2 keywords from your target job description.',
                    'Keep your summary to 2–3 focused sentences.',
                  ].map((tip) => (
                    <div key={tip} className="flex items-start gap-2">
                      <CheckCircle2 size={13} className="mt-0.5 flex-shrink-0 text-violet-2" />
                      <p className="text-[11.5px] leading-relaxed text-[#D4D4D8]">{tip}</p>
                    </div>
                  ))}
                </div>
                <button onClick={() => navigate('/resume')} className="mt-4 w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-violet/30 bg-violet/10 py-2 text-[12px] font-semibold text-violet-2 hover:bg-violet/20 transition-colors">
                  Open AI editor <ArrowRight size={13} />
                </button>
              </div>

              {/* Job match */}
              <button onClick={() => navigate('/resume')} className="w-full rounded-2xl border border-white/[0.07] bg-white/[0.025] p-5 text-left hover:border-white/15 transition-colors">
                <div className="flex items-center gap-2 mb-2">
                  <Target size={15} className="text-emerald-400" />
                  <p className="text-[13px] font-semibold text-white">Match to a job</p>
                </div>
                <p className="text-[11px] text-silver leading-relaxed">Paste a job description and tailor your resume in seconds.</p>
                <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-medium text-violet-2">Try job matching <ArrowRight size={12} /></span>
              </button>
            </div>
          </Reveal>
        </div>
      </div>
    </div>
  )
}

export default Preview
