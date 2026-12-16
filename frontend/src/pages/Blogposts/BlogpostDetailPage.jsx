import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { deleteBlogpost, getBlogpost } from '../../api/blogposts.js'

export function BlogpostDetailPage({ canEditPortfolio }) {
  const { id } = useParams()
  const [result, setResult] = useState(null)
  const [deletion, setDeletion] = useState(null)

  // Haal opnieuw gegevens op als het ID in de URL verandert.
  useEffect(() => {
    let isActive = true

    async function loadBlogpost() {
      try {
        const blogpost = await getBlogpost(id)
        if (isActive) {
          setResult({ id, blogpost, error: false })
        }
      } catch {
        if (isActive) {
          setResult({ id, blogpost: null, error: true })
        }
      }
    }

    loadBlogpost()

    // Negeer een laat antwoord voor een eerder ID.
    return () => {
      isActive = false
    }
  }, [id])

  async function handleDelete() {
    // Vraag om bevestiging voordat de blogpost wordt verwijderd.
    if (!window.confirm(`Wil je "${result.blogpost.titel}" verwijderen?`)) {
      return
    }

    setDeletion({ id, status: 'pending' })

    try {
      await deleteBlogpost(id)
      setDeletion({ id, status: 'success' })
    } catch (requestError) {
      const message = requestError instanceof TypeError
        ? 'De server is niet bereikbaar. Probeer het opnieuw.'
        : requestError.message
      setDeletion({ id, status: 'error', message })
    }
  }

  const blogpostDeletion = deletion?.id === id ? deletion : null
  let content
  // Toon alleen een resultaat dat bij het huidige ID hoort.
  if (blogpostDeletion?.status === 'success') {
    content = <p role="status">Blogpost verwijderd.</p>
  } else if (!result || result.id !== id) {
    content = <p role="status">Blogpost wordt geladen…</p>
  } else if (result.error) {
    content = <p role="alert">De blogpost kon niet worden geladen.</p>
  } else if (result.blogpost === null) {
    content = <p>Blogpost niet gevonden.</p>
  } else {
    const { titel, inhoud, publicatieDatum } = result.blogpost

    content = (
      <article>
        <h1>{titel}</h1>
        <p>
          <time dateTime={publicatieDatum}>
            {new Date(publicatieDatum).toLocaleDateString('nl-NL')}
          </time>
        </p>
        <p style={{ whiteSpace: 'pre-wrap' }}>{inhoud}</p>
        {canEditPortfolio && (
          <p>
            <Link to={`/blogposts/${id}/bewerken`}>Bewerken</Link>{' '}
            <button type="button" onClick={handleDelete} disabled={deletion?.status === 'pending'}>
              Verwijderen
            </button>
          </p>
        )}
        {blogpostDeletion?.status === 'pending' && <p role="status">Blogpost wordt verwijderd…</p>}
        {blogpostDeletion?.status === 'error' && <p role="alert">{blogpostDeletion.message}</p>}
      </article>
    )
  }

  return (
    <main>
      {content}
      <Link to="/blogposts">Terug naar blogposts</Link>
    </main>
  )
}
