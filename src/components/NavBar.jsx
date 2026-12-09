import { useEffect, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { Menu, X, ArrowRight } from 'lucide-react'
import { Brand } from './ui'

const links = [
  { to: '/', label: 'Home' },
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/userDetails', label: 'Builder' },
  { to: '/resume', label: 'Editor' },
]

export default function NavBar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled || open ? 'bg-[#0A0A0C]/85 backdrop-blur-xl border-b border-white/[0.07]' : 'bg-transparent border-b border-transparent'}`}>
      <nav className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 md:px-8">
        <Brand />

        <div className="hidden md:flex items-center gap-1">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              className={({ isActive }) =>
                `px-4 py-2 text-[13px] font-medium tracking-wide transition-colors duration-200 ${isActive ? 'text-white' : 'text-silver hover:text-white'}`
              }
            >
              {({ isActive }) => (
                <span className="relative">
                  {l.label}
                  {isActive && <span className="absolute -bottom-[9px] left-0 right-0 h-px bg-gradient-to-r from-transparent via-violet to-transparent" />}
                </span>
              )}
            </NavLink>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-3">
          <button onClick={() => navigate('/dashboard')} className="px-4 py-2 text-[13px] font-medium text-silver hover:text-white transition-colors">
            Sign in
          </button>
          <button
            onClick={() => navigate('/userDetails')}
            className="group inline-flex items-center gap-2 rounded-[10px] bg-white px-5 py-2.5 text-[13px] font-semibold text-[#0A0A0C] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_28px_rgba(139,92,246,0.28)]"
          >
            Build my resume
            <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>

        <button
          onClick={() => setOpen((v) => !v)}
          className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-white"
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </nav>

      {open && (
        <div className="md:hidden border-t border-white/[0.07] bg-[#0A0A0C]/95 backdrop-blur-xl px-5 py-5 space-y-1">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `block rounded-lg px-3 py-3 text-sm font-medium ${isActive ? 'bg-white/5 text-white' : 'text-silver hover:text-white hover:bg-white/[0.03]'}`
              }
            >
              {l.label}
            </NavLink>
          ))}
          <div className="pt-3 flex flex-col gap-2">
            <button onClick={() => navigate('/userDetails')} className="btn-primary w-full justify-center !py-3">Build my resume <ArrowRight size={14} /></button>
          </div>
        </div>
      )}
    </header>
  )
}
