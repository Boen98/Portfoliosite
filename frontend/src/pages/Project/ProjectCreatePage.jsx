import { useState } from 'react'
import { Link } from 'react-router'
import { createProject } from '../../api/projects.js'
import { ProjectForm } from '../../components/ProjectForm.jsx'

export function ProjectCreatePage({ user, canEditPortfolio }) {
  const [createdProject, setCreatedProject] = useState(null)

  async function handleSave(project) {
    // De API geeft het nieuwe project met zijn ID terug.
    const savedProject = await createProject(project)
    setCreatedProject(savedProject)
  }

  let content
  if (user === undefined) {
    content = <p role="status">Aanmeldstatus wordt gecontroleerd…</p>
  } else if (!user) {
    content = <p><Link to="/inloggen">Log in</Link> om een project toe te voegen.</p>
  } else if (!canEditPortfolio) {
    content = <p>Je hebt geen rechten om projecten toe te voegen.</p>
  } else if (createdProject) {
    content = (
      <>
        <p role="status">Project aangemaakt.</p>
        <Link to={`/projecten/${createdProject.id}`}>Bekijk het project</Link>
      </>
    )
  } else {
    content = <ProjectForm onSave={handleSave} />
  }

  return (
    <main>
      <h1>Project toevoegen</h1>
      {content}
      <p><Link to="/">Terug naar projecten</Link></p>
    </main>
  )
}
