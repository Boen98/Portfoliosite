export async function getProjects() {
  const response = await fetch('/api/projects')

  if (!response.ok) {
    throw new Error('De projecten konden niet worden geladen.')
  }

  return response.json()
}

// Haal één project op aan de hand van het ID.
export async function getProject(id) {
  if (!/^-?\d+$/.test(id)) {
    return null
  }

  const response = await fetch(`/api/projects/${id}`)

  // Bij 404 bestaat het project niet.
  if (response.status === 404) {
    return null
  }

  if (!response.ok) {
    throw new Error('Het project kon niet worden geladen.')
  }

  return response.json()
}

// Stuur de gegevens van het nieuwe project als JSON naar de API.
export async function createProject(project) {
  const response = await fetch('/api/projects', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(project),
  })

  // Geef een melding die past bij de fout van de API.
  if (response.status === 400) {
    throw new Error('Controleer de ingevulde projectgegevens.')
  }

  if (response.status === 401) {
    throw new Error('Log in om een project toe te voegen.')
  }

  if (response.status === 403) {
    throw new Error('Je hebt geen rechten om projecten toe te voegen.')
  }

  if (!response.ok) {
    throw new Error('Het project kon niet worden aangemaakt.')
  }

  return response.json()
}

// Werk het project met dit ID bij met de ingevulde gegevens.
export async function updateProject(id, project) {
  const response = await fetch(`/api/projects/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(project),
  })

  if (response.status === 400) {
    throw new Error('Controleer de ingevulde projectgegevens.')
  }

  if (response.status === 401) {
    throw new Error('Log in om een project te wijzigen.')
  }

  if (response.status === 403) {
    throw new Error('Je hebt geen rechten om projecten te wijzigen.')
  }

  if (response.status === 404) {
    throw new Error('Project niet gevonden.')
  }

  if (!response.ok) {
    throw new Error('Het project kon niet worden gewijzigd.')
  }

  // De API geeft bij succes 204 zonder inhoud terug.
}

// Verwijder het project met het opgegeven ID.
export async function deleteProject(id) {
  const response = await fetch(`/api/projects/${id}`, {
    method: 'DELETE',
  })

  if (response.status === 401) {
    throw new Error('Log in om een project te verwijderen.')
  }

  if (response.status === 403) {
    throw new Error('Je hebt geen rechten om projecten te verwijderen.')
  }

  if (response.status === 404) {
    throw new Error('Project niet gevonden.')
  }

  if (!response.ok) {
    throw new Error('Het project kon niet worden verwijderd.')
  }

  // De API geeft bij succes 204 zonder inhoud terug.
}
