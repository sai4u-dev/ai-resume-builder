import './App.css'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import Preview from './pages/Preview'
import Home from './pages/Home'
import Form from './pages/Form'
import NavBar from './components/NavBar'
import ResumeSuccessPage from './pages/ResumeSuccessPage'
import ErrorFallback from './components/ErrorFallback'
import { ErrorBoundary } from 'react-error-boundary'
import ResumeBuilder from './pages/PreviewEditing'
import Dashboard from './pages/Dashboard'

function AppShell() {
  const location = useLocation()
  const showNav = true

  return (
    <div className="min-h-screen bg-[#0A0A0C] text-[#F5F5F7]">
      {showNav && <NavBar />}
      <ErrorBoundary FallbackComponent={ErrorFallback} resetKeys={[location.pathname]}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/userDetails" element={<Form />} />
          <Route path="/preview" element={<Preview />} />
          <Route path="/resume-success" element={<ResumeSuccessPage />} />
          <Route path="/resume" element={<ResumeBuilder />} />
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
