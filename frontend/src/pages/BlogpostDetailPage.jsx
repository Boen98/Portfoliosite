import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { getBlogpost } from '../api/blogposts.js'

export function BlogpostDetailPage() {
  const { id } = useParams()
  const [result, setResult] = useState(null)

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

  let content
  // Toon alleen een resultaat dat bij het huidige ID hoort.
  if (!result || result.id !== id) {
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
