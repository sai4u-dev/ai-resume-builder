import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'

/* ── Brand mark ─────────────────────────────────────────────── */
export function Brand({ compact = false, tone = 'dark' }) {
  const light = tone === 'light'
  return (
    <Link to="/" className="group flex items-center gap-2.5" aria-label="ResumeAI home">
      <span
        className={`relative flex h-9 w-9 items-center justify-center rounded-[10px] bg-gradient-to-br from-violet-2 to-violet-glow transition-all duration-300 group-hover:scale-105 group-hover:-rotate-3 ${
          light
            ? 'shadow-[0_4px_16px_rgba(139,92,246,0.32)] group-hover:shadow-[0_6px_22px_rgba(139,92,246,0.45)]'
            : 'shadow-[0_4px_20px_rgba(139,92,246,0.35)]'
        }`}
      >
        <svg width="17" height="17" viewBox="0 0 18 18" fill="none" aria-hidden="true">
          <path
            d="M4 2.5h7.2a2.8 2.8 0 0 1 0 5.6H4V2.5Z"
            stroke="white"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M4 8.1h8.5a2.7 2.7 0 0 1 0 5.4H4V8.1Z"
            stroke="white"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M4 13.5h5" stroke="white" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </span>
      {!compact && (
        <span
          className={`text-[17px] font-semibold tracking-[-0.03em] ${light ? 'text-zinc-900' : 'text-white'}`}
        >
          resume
          <span className={light ? 'text-violet-600' : 'text-violet-2'}>ai</span>
        </span>
      )}
    </Link>
  )
}

/* ── Scroll reveal ──────────────────────────────────────────── */
export function Reveal({ children, delay = 0, className = '' }) {
  const ref = useRef(null)
  const [shown, setShown] = useState(() => typeof IntersectionObserver === 'undefined')

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true)
          observer.unobserve(el)
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      className={`${className} transition-all duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${shown ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  )
}

/* ── Ambient background ─────────────────────────────────────── */
export function Ambient({ variant = 'landing' }) {
  if (variant === 'dashboard') {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-40 left-1/3 h-96 w-96 rounded-full bg-violet/10 blur-[120px]" />
        <div className="absolute bottom-0 right-0 h-80 w-80 rounded-full bg-indigo-500/10 blur-[120px]" />
      </div>
    )
  }
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="hero-glow absolute inset-0" />
      <div className="grid-bg absolute inset-0 opacity-[0.55] [mask-image:radial-gradient(ellipse_at_top,black,transparent_75%)]" />
      <div className="absolute -left-40 top-40 h-[500px] w-[500px] rounded-full bg-violet/10 blur-[130px] animate-pulse-glow" />
      <div className="absolute -right-40 top-96 h-[520px] w-[520px] rounded-full bg-indigo-600/10 blur-[140px] animate-pulse-glow delay-3" />
      <div className="absolute bottom-0 left-1/2 h-64 w-[700px] -translate-x-1/2 rounded-full bg-violet-glow/10 blur-[100px]" />
    </div>
  )
}

/* ── Circular score ring ────────────────────────────────────── */
export function ScoreRing({
  value,
  size = 64,
  stroke = 5,
  color = '#8B5CF6',
  track = 'rgba(255,255,255,0.09)',
  children,
}) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const offset = c - (Math.min(Math.max(value, 0), 100) / 100) * c
  return (
    <div
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          className="transition-[stroke-dashoffset] duration-1000 ease-out"
          style={{ filter: `drop-shadow(0 0 6px ${color}80)` }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">{children}</div>
    </div>
  )
}

/* ── Mini sparkline ─────────────────────────────────────────── */
export function Sparkline({ data, color = '#A78BFA', height = 48, width = 180 }) {
  const max = Math.max(...data)
  const min = Math.min(...data)
  const range = max - min || 1
  const pts = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * width
      const y = height - 4 - ((v - min) / range) * (height - 8)
      return `${x},${y}`
    })
    .join(' ')
  const area = `M 0,${height} L ${pts.replace(/ /g, ' L ')} L ${width},${height} Z`

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      className="overflow-visible"
    >
      <defs>
        <linearGradient id={`spark-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.28" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#spark-${color.replace('#', '')})`} />
      <polyline
        points={pts}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx={width}
        cy={pts.split(' ').at(-1).split(',')[1]}
        r="3.5"
        fill={color}
        stroke="#141418"
        strokeWidth="2"
      />
    </svg>
  )
}

/* ── Tag ────────────────────────────────────────────────────── */
export function Chip({ children, tone = 'violet', className = '' }) {
  const tones = {
    violet: 'border-violet/25 bg-violet/10 text-violet-2',
    green: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-400',
    amber: 'border-amber-500/25 bg-amber-500/10 text-amber-400',
    neutral: 'border-white/10 bg-white/5 text-silver',
  }
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold tracking-wide ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  )
}

/* ── Arrow link ─────────────────────────────────────────────── */
export function ArrowLink({ children, onClick, href }) {
  const inner = (
    <>
      {children}{' '}
      <ArrowUpRight
        size={15}
        className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
      />
    </>
  )
  if (href)
    return (
      <a
        href={href}
        className="group inline-flex items-center gap-2 text-sm font-medium text-violet-2 hover:text-white transition-colors"
      >
        {inner}
      </a>
    )
  return (
    <button
      onClick={onClick}
      className="group inline-flex items-center gap-2 text-sm font-medium text-violet-2 hover:text-white transition-colors"
    >
      {inner}
    </button>
  )
}

/* ── Section heading ────────────────────────────────────────── */
export function SectionHeading({ eyebrow, title, description, align = 'center' }) {
  return (
    <div className={`${align === 'center' ? 'mx-auto text-center' : ''} max-w-2xl`}>
      <Reveal>
        <div className={`section-label ${align === 'center' ? 'justify-center' : ''}`}>
          {eyebrow}
        </div>
      </Reveal>
      <Reveal delay={80}>
        <h2 className="text-balance text-3xl font-semibold tracking-[-0.04em] text-white sm:text-4xl md:text-[42px] md:leading-[1.15]">
          {title}
        </h2>
      </Reveal>
      {description && (
        <Reveal delay={140}>
          <p
            className={`mt-5 text-[15px] leading-relaxed text-silver ${align === 'center' ? 'mx-auto' : ''}`}
          >
            {description}
          </p>
        </Reveal>
      )}
    </div>
  )
}
