import { useNavigate } from 'react-router-dom'
import { AlertTriangle, ArrowLeft, Home } from 'lucide-react'

function ErrorFallback({ resetErrorBoundary }) {
  const navigate = useNavigate()

  const goHome = () => {
    resetErrorBoundary?.()
    navigate('/')
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-ink px-6 py-20 text-center text-paper">
      <div className="hero-glow pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="grid-bg pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />

      <div className="relative flex w-full max-w-md flex-col items-center">
        <div className="mb-8 flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-400/20 bg-amber-400/[0.06] text-amber-300">
          <AlertTriangle size={28} />
        </div>

        <p className="section-label mb-4">Something broke</p>
        <h1 className="text-4xl font-semibold leading-[1.05] tracking-[-0.03em] text-white sm:text-5xl">
          An unexpected
          <br />
          <span className="font-serif italic text-violet-2">error occurred.</span>
        </h1>
        <p className="mt-5 max-w-sm text-sm leading-relaxed text-silver">
          We hit a snag rendering this page. Nothing was lost — head back and pick up where you left
          off.
        </p>

        <button onClick={goHome} className="btn-primary mt-9">
          <Home size={16} />
          Back to home
        </button>

        <button
          onClick={() => window.history.back()}
          className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-silver transition-colors hover:text-white"
        >
          <ArrowLeft size={13} />
          Go back
        </button>
      </div>
    </div>
  )
}

export default ErrorFallback
