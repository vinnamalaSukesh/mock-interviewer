import { useState, useSyncExternalStore } from 'react'
import Dashboard from './pages/Dashboard.jsx'
import Interview from './pages/Interview.jsx'
import Profile from './pages/Profile.jsx'

const NAV = [
  { hash: '#/', label: 'Dashboard' },
  { hash: '#/profile', label: 'Profile' },
]

function subscribeToHash(callback) {
  window.addEventListener('hashchange', callback)
  return () => window.removeEventListener('hashchange', callback)
}

function App() {
  // The page lives in the URL hash, so refresh and the back button work.
  const hash = useSyncExternalStore(subscribeToHash, () => window.location.hash)
  const [interview, setInterview] = useState(null) // { config, message }

  let current = '#/'
  if (hash === '#/profile') current = hash
  // A refresh clears the interview, so this falls back to the dashboard.
  if (hash === '#/interview' && interview) current = hash

  function openInterview(started) {
    setInterview(started)
    window.location.hash = '#/interview'
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center gap-4 px-4 py-3 sm:gap-6">
          <span className="font-semibold text-gray-900">Interviewer</span>
          <nav className="flex gap-1">
            {NAV.map(({ hash, label }) => (
              <a
                key={hash}
                href={hash}
                aria-current={current === hash ? 'page' : undefined}
                className="rounded-lg px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 aria-[current=page]:bg-gray-100 aria-[current=page]:font-medium aria-[current=page]:text-gray-900"
              >
                {label}
              </a>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">
        {current === '#/' && <Dashboard onInterviewStarted={openInterview} />}
        {current === '#/profile' && <Profile />}
        {current === '#/interview' && <Interview interview={interview} />}
      </main>
    </div>
  )
}

export default App
