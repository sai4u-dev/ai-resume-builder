import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Loader2, LogIn, UserPlus } from 'lucide-react'
import { api, setToken } from '../lib/api'
import { trackActivity } from '../lib/activity'
import { Ambient, Reveal } from '../components/ui'

export default function Auth() {
  const navigate = useNavigate()
  const [mode, setMode] = useState('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const payload =
        mode === 'register'
          ? { name: name.trim(), email: email.trim(), password }
          : { email: email.trim(), password }
      const result = mode === 'register' ? await api.register(payload) : await api.login(payload)
      if (result?.token) setToken(result.token)
      trackActivity(mode === 'register' ? 'user.registered.client' : 'user.login.client', {
        email: email.trim(),
      })
      navigate('/dashboard')
    } catch (err) {
      setError(err?.message || 'Authentication failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative min-h-screen bg-[#0A0A0C] px-5 pt-28 pb-16">
      <Ambient variant="dashboard" />
      <div className="relative mx-auto max-w-md">
        <Reveal>
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-6 md:p-8 shadow-[0_20px_60px_rgba(0,0,0,0.35)]">
            <p className="section-label">Account</p>
            <h1 className="text-3xl font-semibold tracking-[-0.04em] text-white">
              {mode === 'login' ? 'Sign in' : 'Create account'}
            </h1>
            <p className="mt-2 text-[14px] text-silver">
              {mode === 'login'
                ? 'Sign in to save activity and resumes to your account.'
                : 'Create an account to store your activity and resumes in MongoDB.'}
            </p>

            <div className="mt-6 grid grid-cols-2 gap-2 rounded-xl border border-white/[0.07] bg-white/[0.02] p-1">
              <button
                type="button"
                onClick={() => setMode('login')}
                className={`rounded-lg px-3 py-2 text-[13px] font-medium transition-colors ${mode === 'login' ? 'bg-white/[0.08] text-white' : 'text-silver hover:text-white'}`}
              >
                Sign in
              </button>
              <button
                type="button"
                onClick={() => setMode('register')}
                className={`rounded-lg px-3 py-2 text-[13px] font-medium transition-colors ${mode === 'register' ? 'bg-white/[0.08] text-white' : 'text-silver hover:text-white'}`}
              >
                Sign up
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {mode === 'register' && (
                <div>
                  <label className="mb-1.5 block text-[12px] font-medium text-silver">Name</label>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="input-dark"
                    placeholder="Your name"
                    autoComplete="name"
                    required
                  />
                </div>
              )}
              <div>
                <label className="mb-1.5 block text-[12px] font-medium text-silver">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-dark"
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[12px] font-medium text-silver">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-dark"
                  placeholder={mode === 'register' ? 'At least 8 characters' : 'Your password'}
                  autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                  minLength={8}
                  required
                />
              </div>

              {error && (
                <div className="rounded-xl border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-[12px] text-rose-200">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="btn-violet w-full justify-center disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 size={15} className="animate-spin" />
                    {mode === 'login' ? 'Signing in…' : 'Creating account…'}
                  </>
                ) : mode === 'login' ? (
                  <>
                    <LogIn size={15} /> Sign in <ArrowRight size={15} />
                  </>
                ) : (
                  <>
                    <UserPlus size={15} /> Create account <ArrowRight size={15} />
                  </>
                )}
              </button>
            </form>

            <p className="mt-5 text-[11px] leading-relaxed text-silver-2">
              No account? You can still use the editor locally. Sign in is only needed for saved
              account data and activity logs.
            </p>
          </div>
        </Reveal>
      </div>
    </div>
  )
}
