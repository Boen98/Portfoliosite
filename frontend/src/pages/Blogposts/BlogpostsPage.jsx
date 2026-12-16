import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { getBlogposts } from '../../api/blogposts.js'

export function BlogpostsPage({ canEditPortfolio }) {
  const [blogposts, setBlogposts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  // Haal de lijst op zodra de pagina opent.
  useEffect(() => {
    let isActive = true

    async function loadBlogposts() {
      try {
        const data = await getBlogposts()
        if (isActive) {
          setBlogposts(data)
        }
      } catch {
        if (isActive) {
          setError(true)
        }
      } finally {
        if (isActive) {
          setLoading(false)
        }
      }
    }

    loadBlogposts()

    return () => {
      isActive = false
    }
  }, [])

  let content
  if (loading) {
    content = <p role="status">Blogposts worden geladen…</p>
  } else if (error) {
    content = <p role="alert">De blogposts konden niet worden geladen.</p>
  } else if (blogposts.length === 0) {
    content = <p>Geen blogposts gevonden.</p>
  } else {
    // De titel is een link naar de bijbehorende blogpost.
    content = (
      <ul>
        {blogposts.map((blogpost) => (
          <li key={blogpost.id}>
            <Link to={`/blogposts/${blogpost.id}`}>{blogpost.titel}</Link>
          </li>
        ))}
      </ul>
    )
  }

  return (
    <main>
      <h1>Blogposts</h1>
      {canEditPortfolio && <p><Link to="/blogposts/nieuw">Blogpost toevoegen</Link></p>}
      {content}
    </main>
  )
}
