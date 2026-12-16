import { useEffect, useState } from 'react'
import { Link, Navigate, Route, Routes } from 'react-router'
import { getCurrentUser, logout } from './api/auth.js'
import { ProjectsPage } from './pages/Project/ProjectsPage.jsx'
import { ProjectCreatePage } from './pages/Project/ProjectCreatePage.jsx'
import { ProjectDetailPage } from './pages/Project/ProjectDetailPage.jsx'
import { ProjectEditPage } from './pages/Project/ProjectEditPage.jsx'
import { BlogpostsPage } from './pages/Blogposts/BlogpostsPage.jsx'
import { BlogpostDetailPage } from './pages/Blogposts/BlogpostDetailPage.jsx'
import { BlogpostEditorPage } from './pages/Blogposts/BlogpostEditorPage.jsx'
import { LoginPage } from './pages/Auth/LoginPage.jsx'
import { RegisterPage } from './pages/Auth/RegisterPage.jsx'

export default function App() {
  // undefined tijdens het laden, null als niemand is ingelogd.
  const [user, setUser] = useState(undefined)
  const [loggingOut, setLoggingOut] = useState(false)
  const [authError, setAuthError] = useState('')

  // Alleen editors en admins krijgen de beheeroptie te zien.
  const canEditPortfolio = user?.roles.some((role) => role === 'Editor' || role === 'Admin') ?? false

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
        <Route path="/" element={<ProjectsPage canEditPortfolio={canEditPortfolio} />} />
        <Route
          path="/projecten/nieuw"
          element={<ProjectCreatePage user={user} canEditPortfolio={canEditPortfolio} />}
        />
        <Route path="/projecten/:id" element={<ProjectDetailPage canEditPortfolio={canEditPortfolio} />} />
        <Route
          path="/projecten/:id/bewerken"
          element={<ProjectEditPage user={user} canEditPortfolio={canEditPortfolio} />}
        />
        <Route path="/blogposts" element={<BlogpostsPage canEditPortfolio={canEditPortfolio} />} />
        <Route
          path="/blogposts/nieuw"
          element={<BlogpostEditorPage user={user} canEditPortfolio={canEditPortfolio} />}
        />
        <Route path="/blogposts/:id" element={<BlogpostDetailPage canEditPortfolio={canEditPortfolio} />} />
        <Route
          path="/blogposts/:id/bewerken"
          element={<BlogpostEditorPage user={user} canEditPortfolio={canEditPortfolio} />}
        />
        <Route path="/inloggen" element={<LoginPage user={user} onLogin={handleLogin} />} />
        <Route path="/registreren" element={<RegisterPage />} />
        <Route path="/login" element={<Navigate to="/inloggen" replace />} />
        {/* Toon dit als geen andere route past. */}
        <Route
          path="*"
          element={
            <main>
              <h1>Pagina niet gevonden</h1>
              <Link to="/">Terug naar projecten</Link>
            </main>
          }
        />
      </Routes>
    </>
  )
}
