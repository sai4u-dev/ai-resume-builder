import { useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { ErrorBoundary } from 'react-error-boundary'
import NavBar from './components/NavBar'
import ErrorFallback from './components/ErrorFallback'
import Home from './pages/Home'
import Dashboard from './pages/Dashboard'
import ResumeBuilder from './pages/PreviewEditing'
import Docs from './pages/Docs'
import Auth from './pages/Auth'
import { trackActivity } from './lib/activity'

function AppShell() {
  const location = useLocation()

  useEffect(() => {
    trackActivity('page.viewed', { pathname: location.pathname })
  }, [location.pathname])

  return (
    <div className="min-h-screen bg-[#0A0A0C] text-[#F5F5F7]">
      <NavBar />
      <ErrorBoundary FallbackComponent={ErrorFallback} resetKeys={[location.pathname]}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/resume" element={<ResumeBuilder />} />
          <Route path="/docs" element={<Docs />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/login" element={<Navigate to="/auth" replace />} />
          <Route path="/signup" element={<Navigate to="/auth" replace />} />
          <Route path="/userDetails" element={<Navigate to="/resume" replace />} />
          <Route path="/preview" element={<Navigate to="/resume" replace />} />
          <Route path="/resume-success" element={<Navigate to="/resume" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </ErrorBoundary>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  )
}

export default App
