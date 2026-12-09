import { Sparkles, CheckCircle2 } from 'lucide-react'

function FormImage() {
  return (
    <div className="relative">
      <div className="absolute -inset-6 rounded-3xl bg-violet/10 blur-3xl" aria-hidden="true" />

      <div className="relative rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-violet" />
            <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-violet-2">Live preview</p>
          </div>
          <span className="flex items-center gap-1.5 text-[10px] text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" /> Updating
          </span>
        </div>

        {/* Resume skeleton */}
        <div className="rounded-xl bg-[#FAFAFA] p-5 text-[#111] shadow-lg">
          <div className="flex items-start justify-between border-b border-[#E5E7EB] pb-3">
            <div>
              <div className="h-2.5 w-24 rounded-sm bg-[#111]" />
              <div className="mt-1.5 h-1.5 w-16 rounded-sm bg-[#9CA3AF]" />
            </div>
            <div className="space-y-1">
              <div className="h-1.5 w-20 rounded-sm bg-[#E5E7EB]" />
              <div className="h-1.5 w-14 rounded-sm bg-[#E5E7EB]" />
            </div>
          </div>

          <div className="mt-4 space-y-2">
            <div className="h-1.5 w-16 rounded-sm bg-[#111]" />
            <div className="h-1.5 w-full rounded-sm bg-[#E5E7EB]" />
            <div className="h-1.5 w-[90%] rounded-sm bg-[#E5E7EB]" />
            <div className="h-1.5 w-[70%] rounded-sm bg-[#E5E7EB]" />
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <div className="h-1.5 w-12 rounded-sm bg-[#111]" />
              <div className="h-1.5 w-full rounded-sm bg-[#E5E7EB]" />
              <div className="h-1.5 w-4/5 rounded-sm bg-[#E5E7EB]" />
            </div>
            <div className="space-y-1.5">
              <div className="h-1.5 w-12 rounded-sm bg-[#111]" />
              <div className="flex flex-wrap gap-1">
                <div className="h-3 w-8 rounded-sm bg-[#EDE9FE]" />
                <div className="h-3 w-10 rounded-sm bg-[#EDE9FE]" />
                <div className="h-3 w-6 rounded-sm bg-[#EDE9FE]" />
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-lg border border-[#E9D5FF] bg-[#F5F3FF] p-2.5">
            <div className="flex items-center gap-1.5">
              <Sparkles size={10} className="text-[#7C3AED]" />
              <span className="text-[8px] font-semibold text-[#6D28D9]">AI is polishing your summary…</span>
            </div>
            <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-[#E9D5FF]">
              <div className="h-full w-2/3 rounded-full bg-[#8B5CF6]" />
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2.5">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={14} className="text-emerald-400" />
            <span className="text-[11px] text-silver">ATS score</span>
          </div>
          <span className="text-[15px] font-semibold text-white">91<span className="text-[10px] text-silver-2">/100</span></span>
        </div>
      </div>
    </div>
  )
}

export default FormImage
