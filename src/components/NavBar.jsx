import { useCallback, useEffect, useRef, useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { Menu, X, ArrowRight, Sparkles } from 'lucide-react'
import { Brand } from './ui'
import { clearToken, getToken } from '../lib/api'

const links = [
  { to: '/', label: 'Home' },
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/resume', label: 'Editor' },
  { to: '/docs', label: 'Docs' },
]

export default function NavBar() {
  const [scrolled, setScrolled] = useState(false)
  const [progress, setProgress] = useState(0)
  const [open, setOpen] = useState(false)
  const [authed, setAuthed] = useState(() => Boolean(getToken()))
  const [indicator, setIndicator] = useState({ left: 0, width: 0, visible: false })
  const linkRefs = useRef(new Map())
  const linksRef = useRef(null)
  const navigate = useNavigate()
  const location = useLocation()

  const activeIndex = links.findIndex((l) =>
    l.to === '/' ? location.pathname === '/' : location.pathname.startsWith(l.to),
  )

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12)
      const max = document.documentElement.scrollHeight - window.innerHeight
      setProgress(max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  useEffect(() => {
    const sync = () => setAuthed(Boolean(getToken()))
    sync()
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [location.pathname])

  const measureIndicator = useCallback(() => {
    const active = links[activeIndex]
    const el = active && linkRefs.current.get(active.to)
    if (!el) {
      setIndicator((prev) => (prev.visible ? { ...prev, visible: false } : prev))
      return
    }
    const width = el.offsetWidth
    const left = el.offsetLeft
    setIndicator((prev) =>
      prev.visible && prev.left === left && prev.width === width
        ? prev
        : { left, width, visible: width > 0 },
    )
  }, [activeIndex])

  useEffect(() => {
    const raf = requestAnimationFrame(measureIndicator)
    const container = linksRef.current
    const observer =
      typeof ResizeObserver !== 'undefined' && container
        ? new ResizeObserver(measureIndicator)
        : null
    if (observer && container) observer.observe(container)
    window.addEventListener('resize', measureIndicator)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', measureIndicator)
      observer?.disconnect()
    }
  }, [measureIndicator])

  function handleAuthClick() {
    if (authed) {
      clearToken()
      setAuthed(false)
      navigate('/')
      return
    }
    navigate('/auth')
  }

  return (
    <header
      className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5"
      style={{ opacity: location.pathname !== '/resume' ? 1 : 0, pointerEvents: location.pathname !== '/resume' ? 'auto' : 'none' }}
    >
      <nav
        aria-label="Primary"
        className={`nav-shell relative mx-auto max-w-7xl overflow-hidden rounded-2xl border transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          scrolled || open
            ? 'border-zinc-900/[0.08] bg-white/90 shadow-[0_12px_40px_-12px_rgba(15,23,42,0.18)]'
            : 'border-zinc-900/[0.05] bg-white/70 shadow-[0_8px_30px_-14px_rgba(15,23,42,0.12)]'
        } backdrop-blur-xl backdrop-saturate-150`}
      >
        <div
          className={`relative mx-auto flex max-w-[1400px] items-center justify-between px-4 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] sm:px-6 ${
            scrolled ? 'h-[60px]' : 'h-[68px]'
          }`}
        >
          <Brand tone="light" />

          <div
            ref={linksRef}
            className="relative hidden items-center rounded-full border border-zinc-900/[0.04] bg-zinc-900/[0.03] p-1 md:flex"
          >
            <span
              aria-hidden="true"
              className={`nav-indicator pointer-events-none absolute left-0 top-1 bottom-1 rounded-full bg-white shadow-[0_1px_2px_rgba(15,23,42,0.08),0_4px_12px_-4px_rgba(139,92,246,0.35)] ring-1 ring-violet-500/15 transition-[transform,width,opacity] duration-500 ease-[cubic-bezier(0.34,1.4,0.64,1)] ${
                indicator.visible ? 'opacity-100' : 'opacity-0'
              }`}
              style={{
                width: `${indicator.width}px`,
                transform: `translateX(${indicator.left}px)`,
              }}
            />
            <span
              aria-hidden="true"
              className={`nav-indicator-dot pointer-events-none absolute bottom-[3px] h-[3px] rounded-full bg-gradient-to-r from-violet-500 to-indigo-500 transition-[transform,width,opacity] duration-500 ease-[cubic-bezier(0.34,1.4,0.64,1)] ${
                indicator.visible ? 'opacity-100' : 'opacity-0'
              }`}
              style={{
                width: `${Math.max(indicator.width * 0.34, 0)}px`,
                transform: `translateX(${indicator.left + indicator.width * 0.33}px)`,
              }}
            />
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === '/'}
                ref={(el) => {
                  if (el) linkRefs.current.set(l.to, el)
                  else linkRefs.current.delete(l.to)
                }}
                className={({ isActive }) =>
                  `relative z-10 px-4 py-2 text-[13px] font-medium tracking-wide transition-colors duration-300 ${
                    isActive ? 'text-zinc-900' : 'text-zinc-500 hover:text-zinc-900'
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </div>

          <div className="hidden items-center gap-2 md:flex">
            <button
              onClick={handleAuthClick}
              className="group relative overflow-hidden rounded-full px-4 py-2 text-[13px] font-medium text-zinc-600 transition-colors duration-300 hover:bg-zinc-900/[0.04] hover:text-zinc-900"
            >
              <span className="relative z-10">{authed ? 'Sign out' : 'Sign in'}</span>
            </button>
            <button
              onClick={() => navigate('/resume')}
              className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-zinc-900 px-5 py-2.5 text-[13px] font-semibold text-white shadow-[0_4px_14px_-4px_rgba(15,23,42,0.45)] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:bg-zinc-800 hover:shadow-[0_12px_28px_-8px_rgba(139,92,246,0.55)] active:translate-y-0"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
              />
              <Sparkles
                size={14}
                className="relative transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110"
              />
              <span className="relative">Open editor</span>
              <ArrowRight
                size={14}
                className="relative transition-transform duration-300 group-hover:translate-x-1"
              />
            </button>
          </div>

          <button
            onClick={() => setOpen((v) => !v)}
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-900/10 bg-white/80 text-zinc-900 transition-all duration-300 hover:border-violet-400/50 hover:bg-white active:scale-95 md:hidden"
            aria-label="Toggle menu"
            aria-expanded={open}
            aria-controls="mobile-nav"
          >
            <Menu
              size={18}
              className={`absolute transition-all duration-300 ${
                open ? 'rotate-90 scale-50 opacity-0' : 'rotate-0 scale-100 opacity-100'
              }`}
            />
            <X
              size={18}
              className={`absolute transition-all duration-300 ${
                open ? 'rotate-0 scale-100 opacity-100' : '-rotate-90 scale-50 opacity-0'
              }`}
            />
          </button>
        </div>

        <div
          id="mobile-nav"
          aria-hidden={!open}
          inert={!open}
          className={`grid transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] md:hidden ${
            open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
          }`}
        >
          <div className="overflow-hidden">
            <div className="mx-4 mb-4 space-y-1 rounded-xl border border-zinc-900/[0.05] bg-zinc-900/[0.02] p-2 sm:mx-6">
              {links.map((l, i) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  end={l.to === '/'}
                  onClick={() => setOpen(false)}
                  style={{ transitionDelay: open ? `${60 + i * 45}ms` : '0ms' }}
                  className={({ isActive }) =>
                    `block rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-300 ${
                      isActive
                        ? 'bg-white text-zinc-900 shadow-[0_1px_2px_rgba(15,23,42,0.06),0_4px_12px_-6px_rgba(139,92,246,0.35)] ring-1 ring-violet-500/15'
                        : 'text-zinc-600 hover:bg-white/70 hover:text-zinc-900'
                    } ${open ? 'translate-y-0 opacity-100' : '-translate-y-1 opacity-0'}`
                  }
                >
                  {l.label}
                </NavLink>
              ))}
              <div className="mt-2 flex flex-col gap-2 border-t border-zinc-900/[0.06] pt-2">
                <button
                  onClick={() => {
                    setOpen(false)
                    handleAuthClick()
                  }}
                  className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-zinc-600 transition-colors hover:bg-white/70 hover:text-zinc-900"
                >
                  {authed ? 'Sign out' : 'Sign in'}
                </button>
                <button
                  onClick={() => {
                    setOpen(false)
                    navigate('/resume')
                  }}
                  className="group inline-flex w-full items-center justify-center gap-2 rounded-lg bg-zinc-900 px-4 py-3 text-sm font-semibold text-white transition-all duration-300 hover:bg-zinc-800 hover:shadow-[0_10px_24px_-8px_rgba(139,92,246,0.55)]"
                >
                  Open editor
                  <ArrowRight
                    size={15}
                    className="transition-transform duration-300 group-hover:translate-x-0.5"
                  />
                </button>
              </div>
            </div>
          </div>
        </div>

        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left bg-gradient-to-r from-violet-500 via-indigo-500 to-violet-400 transition-transform duration-150 ease-out"
          style={{ transform: `scaleX(${progress})` }}
        />
      </nav>
    </header>
  )
}
