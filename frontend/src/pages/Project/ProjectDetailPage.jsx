import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { deleteProject, getProject } from '../../api/projects.js'

export function ProjectDetailPage({ canEditPortfolio }) {
  const { id } = useParams()
  const [result, setResult] = useState(null)
  const [deletion, setDeletion] = useState(null)

  // Haal het project opnieuw op als het ID in de URL verandert.
  useEffect(() => {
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

    // Negeer een laat antwoord voor een eerder ID.
    return () => {
      isActive = false
    }
  }, [id])

  async function handleDelete() {
    // Vraag om bevestiging voordat het verzoek wordt verstuurd.
    if (!window.confirm(`Wil je "${result.project.titel}" verwijderen?`)) {
      return
    }

    setDeletion({ id, status: 'pending' })

    try {
      await deleteProject(id)
      setDeletion({ id, status: 'success' })
    } catch (requestError) {
      const message = requestError instanceof TypeError
        ? 'De server is niet bereikbaar. Probeer het opnieuw.'
        : requestError.message
      setDeletion({ id, status: 'error', message })
    }
  }

  const projectDeletion = deletion?.id === id ? deletion : null
  let content
  // Toon alleen het resultaat voor het huidige ID.
  if (projectDeletion?.status === 'success') {
    content = <p role="status">Project verwijderd.</p>
  } else if (!result || result.id !== id) {
    content = <p role="status">Project wordt geladen…</p>
  } else if (result.error) {
    content = <p role="alert">Het project kon niet worden geladen.</p>
  } else if (result.project === null) {
    content = <p>Project niet gevonden.</p>
  } else {
    content = (
      <article>
        <h1>{result.project.titel}</h1>
        <p>{result.project.beschrijving}</p>
        {canEditPortfolio && (
          <p>
            <Link to={`/projecten/${id}/bewerken`}>Bewerken</Link>{' '}
            <button type="button" onClick={handleDelete} disabled={deletion?.status === 'pending'}>
              Verwijderen
            </button>
          </p>
        )}
        {projectDeletion?.status === 'pending' && <p role="status">Project wordt verwijderd…</p>}
        {projectDeletion?.status === 'error' && <p role="alert">{projectDeletion.message}</p>}
      </article>
    )
  }

  return (
    <main>
      {content}
      <Link to="/">Terug naar projecten</Link>
    </main>
  )
}
