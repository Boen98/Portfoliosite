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
