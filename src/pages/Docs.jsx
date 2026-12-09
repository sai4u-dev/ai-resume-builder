import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, Wrench, Rocket, Shield, LifeBuoy, FolderTree } from 'lucide-react'
import { Ambient, Reveal } from '../components/ui'

const sections = [
  { id: 'getting-started', label: 'Getting started', icon: Rocket },
  { id: 'configuration', label: 'Configuration', icon: Wrench },
  { id: 'architecture', label: 'Architecture', icon: FolderTree },
  { id: 'scripts', label: 'Scripts & testing', icon: BookOpen },
  { id: 'troubleshooting', label: 'Troubleshooting', icon: LifeBuoy },
  { id: 'security', label: 'Security notes', icon: Shield },
]

function CodeBlock({ children }) {
  return (
    <pre className="overflow-x-auto rounded-xl border border-white/[0.08] bg-[#0D0D10] p-4 text-[12px] leading-relaxed text-[#D4D4D8]">
      <code>{children}</code>
    </pre>
  )
}

export default function Docs() {
  const [active, setActive] = useState('getting-started')
  const activeSection = useMemo(
    () => sections.find((s) => s.id === active) || sections[0],
    [active],
  )
  const ActiveIcon = activeSection.icon

  return (
    <div className="relative min-h-screen bg-[#0A0A0C] pt-28 pb-16 text-[#F5F5F7]">
      <Ambient variant="dashboard" />
      <div className="relative mx-auto grid max-w-7xl gap-8 px-5 md:px-8 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="lg:sticky lg:top-24 lg:h-fit">
          <Reveal>
            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4">
              <p className="section-label mb-4">Documentation</p>
              <nav className="space-y-1" aria-label="Documentation sections">
                {sections.map((section) => {
                  const Icon = section.icon
                  const isActive = section.id === active
                  return (
                    <button
                      key={section.id}
                      onClick={() => setActive(section.id)}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[13px] transition-colors ${
                        isActive
                          ? 'bg-violet/10 text-white ring-1 ring-violet/25'
                          : 'text-silver hover:bg-white/[0.04] hover:text-white'
                      }`}
                    >
                      <Icon size={15} className={isActive ? 'text-violet-2' : 'text-silver-2'} />
                      {section.label}
                    </button>
                  )
                })}
              </nav>
              <div className="mt-5 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
                <p className="text-[12px] font-medium text-white">Need the full guide?</p>
                <p className="mt-1 text-[11px] leading-relaxed text-silver">
                  The README in the repository includes setup, deployment, and contribution details.
                </p>
              </div>
            </div>
          </Reveal>
        </aside>

        <main>
          <Reveal delay={60}>
            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-6 md:p-8">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet/10 text-violet-2 ring-1 ring-violet/20">
                  <ActiveIcon size={18} />
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-violet-2">
                    ResumeAI Docs
                  </p>
                  <h1 className="text-2xl font-semibold tracking-tight text-white md:text-3xl">
                    {activeSection.label}
                  </h1>
                </div>
              </div>

              <div className="mt-8 space-y-8 text-[14px] leading-relaxed text-silver">
                {active === 'getting-started' && (
                  <>
                    <section>
                      <h2 className="text-[16px] font-semibold text-white">Overview</h2>
                      <p className="mt-2">
                        ResumeAI is a React + Vite resume builder. You can create a resume, edit
                        sections, reorder content, choose a template, check an ATS-style score, and
                        export a PDF using the browser print dialog.
                      </p>
                    </section>
                    <section>
                      <h2 className="text-[16px] font-semibold text-white">Local setup</h2>
                      <div className="mt-3 space-y-3">
                        <CodeBlock>{`npm install
cp .env.example .env
npm run dev`}</CodeBlock>
                        <p>
                          Open <span className="text-white">http://localhost:5173</span>. The editor
                          works locally without a backend. AI enhancement and auth/resume APIs
                          require the serverless endpoints and environment variables.
                        </p>
                      </div>
                    </section>
                    <section>
                      <h2 className="text-[16px] font-semibold text-white">Project goals</h2>
                      <ul className="mt-3 list-disc space-y-2 pl-5">
                        <li>Keep the UI fast and easy to use.</li>
                        <li>Store draft data locally so users do not lose work.</li>
                        <li>Use clear, testable utility functions for scoring and matching.</li>
                        <li>Make the codebase friendly for new contributors.</li>
                      </ul>
                    </section>
                  </>
                )}

                {active === 'configuration' && (
                  <>
                    <section>
                      <h2 className="text-[16px] font-semibold text-white">
                        Environment variables
                      </h2>
                      <p className="mt-2">
                        Create a <span className="text-white">.env</span> file from{' '}
                        <span className="text-white">.env.example</span>.
                      </p>
                      <div className="mt-3">
                        <CodeBlock>{`MONGODB_URI=...
MONGODB_DB=resumeai
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=7d
GROQ_API_KEY=...
GROQ_MODEL=llama-3.3-70b-versatile
CORS_ORIGIN=
VITE_API_BASE=`}</CodeBlock>
                      </div>
                    </section>
                    <section>
                      <h2 className="text-[16px] font-semibold text-white">Notes</h2>
                      <ul className="mt-3 list-disc space-y-2 pl-5">
                        <li>
                          <span className="text-white">VITE_API_BASE</span> is optional. Leave it
                          empty when frontend and API share the same origin.
                        </li>
                        <li>
                          <span className="text-white">GROQ_API_KEY</span> is required only for AI
                          text enhancement.
                        </li>
                        <li>
                          <span className="text-white">MONGODB_URI</span> and{' '}
                          <span className="text-white">JWT_SECRET</span> are required for
                          auth/resume API routes.
                        </li>
                        <li>
                          Never commit real secrets. <span className="text-white">.env</span> is
                          ignored by git.
                        </li>
                      </ul>
                    </section>
                  </>
                )}

                {active === 'architecture' && (
                  <>
                    <section>
                      <h2 className="text-[16px] font-semibold text-white">Folder structure</h2>
                      <div className="mt-3">
                        <CodeBlock>{`src/
  components/    Shared UI components
  config/        Client environment config
  lib/           API client
  pages/         Route-level pages (Home, Dashboard, Editor, Docs)
  test/          Test setup and helpers
  utils/         Pure utilities (storage, scoring, templates)
api/             Vercel-style serverless endpoints
server/          Shared server helpers (auth, db, validation)
cypress/         End-to-end tests`}</CodeBlock>
                      </div>
                    </section>
                    <section>
                      <h2 className="text-[16px] font-semibold text-white">Key design choices</h2>
                      <ul className="mt-3 list-disc space-y-2 pl-5">
                        <li>
                          <span className="text-white">Local-first editing:</span> resume drafts are
                          saved in localStorage.
                        </li>
                        <li>
                          <span className="text-white">Pure utilities:</span> ATS scoring and
                          keyword matching live in{' '}
                          <span className="text-white">src/utils/resumeScoring.js</span> and are
                          unit tested.
                        </li>
                        <li>
                          <span className="text-white">Small API client:</span>{' '}
                          <span className="text-white">src/lib/api.js</span> centralizes fetch, auth
                          headers, and error handling.
                        </li>
                        <li>
                          <span className="text-white">Server validation:</span> API routes validate
                          inputs and use JWT + MongoDB helpers.
                        </li>
                      </ul>
                    </section>
                  </>
                )}

                {active === 'scripts' && (
                  <>
                    <section>
                      <h2 className="text-[16px] font-semibold text-white">Common commands</h2>
                      <div className="mt-3">
                        <CodeBlock>{`npm run dev          # Start local dev server
npm run build        # Production build
npm run preview      # Preview production build
npm run lint         # ESLint
npm run format       # Prettier write
npm run format:check # Prettier check
npm run test         # Vitest unit/integration tests
npm run test:watch   # Vitest watch mode
npm run cy:run       # Cypress E2E (requires preview server)`}</CodeBlock>
                      </div>
                    </section>
                    <section>
                      <h2 className="text-[16px] font-semibold text-white">Testing strategy</h2>
                      <ul className="mt-3 list-disc space-y-2 pl-5">
                        <li>
                          <span className="text-white">Vitest + React Testing Library</span> for
                          components, utilities, and page behavior.
                        </li>
                        <li>
                          <span className="text-white">Cypress</span> for core user flows like
                          opening the editor, editing content, and exporting.
                        </li>
                        <li>Tests avoid real network calls by mocking the API client.</li>
                      </ul>
                    </section>
                  </>
                )}

                {active === 'troubleshooting' && (
                  <>
                    <section>
                      <h2 className="text-[16px] font-semibold text-white">Common issues</h2>
                      <div className="mt-3 space-y-4">
                        <div>
                          <p className="font-medium text-white">AI enhancement fails</p>
                          <p className="mt-1">
                            Confirm <span className="text-white">GROQ_API_KEY</span> is set in your
                            deployment or local API environment. The editor still works without AI.
                          </p>
                        </div>
                        <div>
                          <p className="font-medium text-white">
                            Auth or save endpoints return 500
                          </p>
                          <p className="mt-1">
                            Check <span className="text-white">MONGODB_URI</span> and{' '}
                            <span className="text-white">JWT_SECRET</span>. The JWT secret must be
                            at least 32 characters.
                          </p>
                        </div>
                        <div>
                          <p className="font-medium text-white">
                            PDF download opens a print window
                          </p>
                          <p className="mt-1">
                            This is expected. The app uses the browser print dialog so users can
                            choose “Save as PDF”.
                          </p>
                        </div>
                        <div>
                          <p className="font-medium text-white">Port already in use</p>
                          <p className="mt-1">
                            Vite defaults to 5173 and preview to 4173. Stop the other process or
                            change the port in <span className="text-white">vite.config.js</span>.
                          </p>
                        </div>
                      </div>
                    </section>
                  </>
                )}

                {active === 'security' && (
                  <>
                    <section>
                      <h2 className="text-[16px] font-semibold text-white">Security basics</h2>
                      <ul className="mt-3 list-disc space-y-2 pl-5">
                        <li>
                          Secrets are loaded from environment variables and are not committed.
                        </li>
                        <li>Passwords are hashed with bcrypt before storage.</li>
                        <li>
                          JWTs are signed with a server-side secret and expire based on
                          configuration.
                        </li>
                        <li>
                          API inputs are validated and request bodies are size-limited for resume
                          data.
                        </li>
                        <li>
                          Report vulnerabilities privately as described in{' '}
                          <span className="text-white">SECURITY.md</span>.
                        </li>
                      </ul>
                    </section>
                    <section>
                      <h2 className="text-[16px] font-semibold text-white">
                        Responsible disclosure
                      </h2>
                      <p className="mt-2">
                        Please do not open public issues for sensitive security reports. Follow the
                        instructions in the repository’s SECURITY.md.
                      </p>
                    </section>
                  </>
                )}
              </div>

              <div className="mt-10 flex flex-wrap items-center gap-3 border-t border-white/[0.07] pt-6">
                <Link to="/resume" className="btn-violet !py-2.5 !px-5 !text-[13px]">
                  Open editor
                </Link>
                <Link to="/" className="btn-secondary !py-2.5 !px-5 !text-[13px]">
                  Back to home
                </Link>
              </div>
            </div>
          </Reveal>
        </main>
      </div>
    </div>
  )
}
