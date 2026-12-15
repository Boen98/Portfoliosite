import { useEffect, useState } from 'react'
import { Link, Navigate, Route, Routes } from 'react-router'
import { getCurrentUser, logout } from './api/auth.js'
import { ProjectsPage } from './pages/ProjectsPage.jsx'
import { ProjectDetailPage } from './pages/ProjectDetailPage.jsx'
import { BlogpostsPage } from './pages/BlogpostsPage.jsx'
import { BlogpostDetailPage } from './pages/BlogpostDetailPage.jsx'
import { LoginPage } from './pages/LoginPage.jsx'
import { RegisterPage } from './pages/RegisterPage.jsx'

export default function App() {
  // undefined tijdens het laden, null als niemand is ingelogd.
  const [user, setUser] = useState(undefined)
  const [loggingOut, setLoggingOut] = useState(false)
  const [authError, setAuthError] = useState('')

  // Herstel de aanmeldstatus bij het openen of verversen van de site.
  useEffect(() => {
    let isActive = true

    async function checkSession() {
      try {
        const currentUser = await getCurrentUser()
        if (isActive) {
          setUser(currentUser)
        }
      } catch {
        if (isActive) {
          setUser(null)
          setAuthError('De aanmeldstatus kon niet worden gecontroleerd.')
        }
      }
    }

    checkSession()

    return () => {
      isActive = false
    }
  }, [])

  function handleLogin(currentUser) {
    setUser(currentUser)
    setAuthError('')
  }

  async function handleLogout() {
    setLoggingOut(true)
    setAuthError('')

    try {
      await logout()
      setUser(null)
    } catch {
      setAuthError('Uitloggen is niet gelukt. Probeer het opnieuw.')
    } finally {
      setLoggingOut(false)
    }
  }

  return (
    <>
      <nav aria-label="Hoofdnavigatie">
        <Link to="/">Projecten</Link>
        {' · '}
        <Link to="/blogposts">Blogposts</Link>

        {user === null && (
          <>
            {' · '}
            <Link to="/inloggen">Inloggen</Link>
            {' · '}
            <Link to="/registreren">Registreren</Link>
          </>
        )}

        {user && (
          <>
            {' · '}
            <span>{user.email} ({user.roles.join(', ')})</span>
            {' '}
            <button type="button" onClick={handleLogout} disabled={loggingOut}>
              {loggingOut ? 'Bezig met uitloggen…' : 'Uitloggen'}
            </button>
          </>
        )}
      </nav>

      {authError && <p role="alert">{authError}</p>}

      <Routes>
        <Route path="/" element={<ProjectsPage />} />
        <Route path="/projecten/:id" element={<ProjectDetailPage />} />
        <Route path="/blogposts" element={<BlogpostsPage />} />
        <Route path="/blogposts/:id" element={<BlogpostDetailPage />} />
        <Route path="/inloggen" element={<LoginPage user={user} onLogin={handleLogin} />} />
        <Route path="/registreren" element={<RegisterPage />} />
        <Route path="/login" element={<Navigate to="/inloggen" replace />} />
      </Routes>
    </>
  )
}
