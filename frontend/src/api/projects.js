export async function getProjects() {
  const response = await fetch('/api/projects')

  if (!response.ok) {
    throw new Error('De projecten konden niet worden geladen.')
  }

  return response.json()
}
