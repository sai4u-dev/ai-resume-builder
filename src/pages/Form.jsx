import FormContainer from '../components/FormContainer'
import { lazy, Suspense, useEffect, useState } from 'react'
import ProgressBar from '../components/ProgressBar'
import { useDispatch } from 'react-redux'
import { updateStoreData } from '../features/formDataSlice'
import { Bounce, ToastContainer } from 'react-toastify'
import CircularLoader from '../components/CircularLoader'
import { Ambient } from '../components/ui'
import { Sparkles, ShieldCheck, Zap } from 'lucide-react'

function Form() {
  const [submittedFormCount, setSubmittedFormCount] = useState(1)
  const dispatch = useDispatch()

  const LazyFormImageComponent = lazy(() => import('../components/FormImage'))

  useEffect(() => {
    const locallyStoredUserData = localStorage.getItem('userData')
    if (locallyStoredUserData) {
      dispatch(updateStoreData(JSON.parse(locallyStoredUserData)))
    }
    const stored = Number(localStorage.getItem('submittedFormCount'))
    if (stored) setSubmittedFormCount(stored)
  }, [dispatch])

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#0A0A0C] pt-24 pb-16">
      <Ambient variant="landing" />

      <div className="relative mx-auto w-full max-w-6xl px-5 md:px-8">
        <div className="mb-10">
          <ProgressBar submittedFormCount={submittedFormCount} />
        </div>

        <div className="grid items-start gap-10 lg:grid-cols-[0.85fr_1.15fr]">
          {/* Left context panel */}
          <div className="hidden lg:block sticky top-28">
            <Suspense fallback={<CircularLoader />}>
              <LazyFormImageComponent />
            </Suspense>

            <div className="mt-8 space-y-3">
              {[
                { icon: Sparkles, title: 'AI-assisted writing', desc: 'Refine every section with one click.' },
                { icon: ShieldCheck, title: 'ATS-safe by default', desc: 'Structure and keywords that pass scanners.' },
                { icon: Zap, title: 'Real-time preview', desc: 'See your resume take shape as you type.' },
              ].map((f) => {
                const Icon = f.icon
                return (
                  <div key={f.title} className="flex items-start gap-3 rounded-xl border border-white/[0.07] bg-white/[0.025] p-4">
                    <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-violet/10 text-violet-2 ring-1 ring-violet/20">
                      <Icon size={16} />
                    </div>
                    <div>
                      <p className="text-[13px] font-medium text-white">{f.title}</p>
                      <p className="text-[11px] text-silver mt-0.5">{f.desc}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Form */}
          <div className="flex-1">
            <FormContainer
              setSubmittedFormCount={setSubmittedFormCount}
              submittedFormCount={submittedFormCount}
            />
          </div>
        </div>
      </div>

      <ToastContainer
        position="top-right"
        autoClose={4000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="dark"
        transition={Bounce}
      />
    </div>
  )
}

export default Form
