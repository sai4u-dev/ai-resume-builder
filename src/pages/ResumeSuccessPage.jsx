import { FaArrowLeft, FaFileDownload, FaHome } from 'react-icons/fa'
import { useNavigate } from 'react-router-dom'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'
import { Ambient, Reveal } from '../components/ui'
import { Check, Sparkles } from 'lucide-react'

export default function ResumeSuccessPage() {
  const navigate = useNavigate()

  const handleDownload = () => {
    const input = document.getElementById('divToPrint')
    if (!input) return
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
    })
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0A0A0C] flex items-center justify-center px-5 py-24">
      <Ambient variant="landing" />
      <Reveal>
        <div className="relative w-full max-w-md rounded-2xl border border-white/[0.08] bg-white/[0.025] p-8 backdrop-blur-xl shadow-[0_30px_100px_rgba(0,0,0,0.5)]">
          <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-violet/60 to-transparent" />

          <div className="flex flex-col items-center text-center">
            <div className="relative">
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-violet to-violet-glow shadow-[0_8px_32px_rgba(139,92,246,0.4)]">
                <Check size={38} className="text-white" strokeWidth={2.5} />
              </div>
              <div className="absolute inset-0 rounded-2xl bg-violet/40 animate-ping opacity-20" />
            </div>

            <span className="mt-7 inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-[10px] font-semibold tracking-widest uppercase text-emerald-400">
              <Sparkles size={11} /> Export complete
            </span>

            <h1 className="mt-4 text-2xl font-semibold tracking-[-0.03em] text-white">
              Your resume is ready.
            </h1>
            <p className="mt-2 text-[14px] leading-relaxed text-silver">
              Downloaded and polished. Go get that interview.
            </p>

            <div className="mt-7 w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

            <div className="mt-7 w-full flex flex-col gap-3">
              <button onClick={handleDownload} className="btn-violet w-full justify-center">
                <FaFileDownload size={14} /> Download again
              </button>
              <button
                onClick={() => navigate('/preview')}
                className="w-full inline-flex items-center justify-center gap-2.5 rounded-[10px] border border-white/12 bg-white/[0.03] py-3 px-6 text-[13px] font-medium text-white hover:bg-white/[0.07] transition-colors"
              >
                <FaArrowLeft size={13} /> Back to preview
              </button>
              <button
                onClick={() => navigate('/dashboard')}
                className="w-full inline-flex items-center justify-center gap-2.5 rounded-[10px] py-3 px-6 text-[13px] font-medium text-silver hover:text-white transition-colors"
              >
                <FaHome size={13} /> Go to dashboard
              </button>
            </div>

            <p className="mt-6 text-[11px] text-silver-2">Crafted with ResumeAI · ATS-optimized</p>
          </div>
        </div>
      </Reveal>
    </div>
  )
}
