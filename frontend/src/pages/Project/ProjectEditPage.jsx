import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { getProject, updateProject } from '../../api/projects.js'
import { ProjectForm } from '../../components/ProjectForm.jsx'

export function ProjectEditPage({ user, canEditPortfolio }) {
  const { id } = useParams()
  const [result, setResult] = useState(null)
  const [savedId, setSavedId] = useState(null)

  // Haal de bestaande gegevens op voor het formulier.
  useEffect(() => {
    if (!canEditPortfolio) {
      return
    }

    let isActive = true

    async function loadProject() {
      try {
        const project = await getProject(id)
        if (isActive) {
          setResult({ id, project, error: false })
        }
      } catch {
        if (isActive) {
          setResult({ id, project: null, error: true })
        }
      }
    }

    loadProject()

    return () => {
      isActive = false
    }
  }, [id, canEditPortfolio])

  async function handleSave(project) {
    await updateProject(id, project)
    setSavedId(id)
  }

  let content
  if (user === undefined) {
    content = <p role="status">Aanmeldstatus wordt gecontroleerd…</p>
  } else if (!user) {
    content = <p><Link to="/inloggen">Log in</Link> om het project te wijzigen.</p>
  } else if (!canEditPortfolio) {
    content = <p>Je hebt geen rechten om projecten te wijzigen.</p>
  } else if (!result || result.id !== id) {
    content = <p role="status">Project wordt geladen…</p>
  } else if (result.error) {
    content = <p role="alert">Het project kon niet worden geladen.</p>
  } else if (!result.project) {
    content = <p>Project niet gevonden.</p>
  } else if (savedId === id) {
    content = <p role="status">Project gewijzigd.</p>
  } else {
    content = <ProjectForm key={id} project={result.project} onSave={handleSave} />
  }

  return (
    <main>
      <h1>Project bewerken</h1>
      {content}
      <p><Link to={`/projecten/${id}`}>Terug naar het project</Link></p>
    </main>
  )
}
