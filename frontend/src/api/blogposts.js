// Haal de lijst met blogposts op.
export async function getBlogposts() {
  const response = await fetch('/api/blogposts')

  if (!response.ok) {
    throw new Error('De blogposts konden niet worden geladen.')
  }

  return response.json()
}

// Haal één blogpost op aan de hand van het ID.
export async function getBlogpost(id) {
  if (!/^-?\d+$/.test(id)) {
    return null
  }

  const response = await fetch(`/api/blogposts/${id}`)

  // Bij 404 bestaat de blogpost niet.
  if (response.status === 404) {
    return null
  }

  if (!response.ok) {
    throw new Error('De blogpost kon niet worden geladen.')
  }

  return response.json()
}

// Geef bij schrijffouten een melding die de gebruiker kan begrijpen.
function checkWriteResponse(response, fallbackMessage) {
  if (response.ok) return

  if (response.status === 400) {
    throw new Error('Controleer de ingevulde bloggegevens.')
  }

  if (response.status === 401) {
    throw new Error('Log in om blogposts te beheren.')
  }

  if (response.status === 403) {
    throw new Error('Je hebt geen rechten om blogposts te beheren.')
  }

  if (response.status === 404) {
    throw new Error('Blogpost niet gevonden.')
  }

  throw new Error(fallbackMessage)
}

// Stuur de nieuwe blogpost als JSON en lees het toegewezen ID uit het antwoord.
export async function createBlogpost(blogpost) {
  const response = await fetch('/api/blogposts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(blogpost),
  })

  checkWriteResponse(response, 'De blogpost kon niet worden aangemaakt.')
  return response.json()
}

// Bij wijzigen en verwijderen geeft de API bij succes 204 zonder inhoud terug.
export async function updateBlogpost(id, blogpost) {
  const response = await fetch(`/api/blogposts/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(blogpost),
  })

  checkWriteResponse(response, 'De blogpost kon niet worden gewijzigd.')
}

export async function deleteBlogpost(id) {
  const response = await fetch(`/api/blogposts/${id}`, { method: 'DELETE' })

  checkWriteResponse(response, 'De blogpost kon niet worden verwijderd.')
}
