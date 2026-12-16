import { useEffect, useState } from 'react'
import { getProjects } from '../../api/projects.js'
import { Link } from 'react-router'

export function ProjectsPage({ canEditPortfolio }) {
  // Bewaar de projecten, de laadstatus en een eventuele foutmelding.
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Haal de projecten op wanneer de pagina opent.
  useEffect(() => {
    let isActive = true

    async function loadProjects() {
      try {
        const data = await getProjects()
        if (isActive) {
          setProjects(data)
        }
      } catch {
        if (isActive) {
          setError('De projecten konden niet worden geladen.')
        }
      } finally {
        if (isActive) {
          setLoading(false)
        }
      }
    }

    loadProjects()

    // Negeer een laat antwoord nadat de pagina is verlaten.
    return () => {
      isActive = false
    }
  }, [])

  // Kies welke melding of lijst de pagina toont.
  let content
  if (loading) {
    content = <p role="status">Projecten worden geladen…</p>
  } else if (error) {
    content = <p role="alert">{error}</p>
  } else if (projects.length === 0) {
    content = <p>Geen projecten gevonden.</p>
  } else {
    // Maak voor elk project een lijstitem met titel en beschrijving.
    content = (
      <ul>
        {projects.map((project) => (
          <li key={project.id}>
            <h2>
          <Link to={`/projecten/${project.id}`}>{project.titel}</Link>
            </h2>
            <p>{project.beschrijving}</p>
          </li>
        ))}
      </ul>
    )
  }

  return (
    <main>
      <h1>Projecten</h1>
      {canEditPortfolio && <p><Link to="/projecten/nieuw">Project toevoegen</Link></p>}
      {content}
    </main>
  )
}
