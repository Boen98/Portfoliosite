import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { createBlogpost, getBlogpost, updateBlogpost } from '../../api/blogposts.js'

function BlogpostForm({ blogpost }) {
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [savedId, setSavedId] = useState(null)
  const originalDate = blogpost?.publicatieDatum?.slice(0, 10) ?? ''

  async function handleSubmit(event) {
    event.preventDefault()

    // Lees de waarden via de namen van de formuliervelden.
    const fields = new FormData(event.currentTarget)
    const values = {
      titel: fields.get('titel').trim(),
      inhoud: fields.get('inhoud').trim(),
      publicatieDatum: fields.get('publicatieDatum'),
    }

    if (!values.titel || !values.inhoud || !values.publicatieDatum) {
      setError('Vul een titel, inhoud en publicatiedatum in.')
      return
    }

    // Bewaar het tijdstip als de publicatiedatum gelijk blijft.
    if (blogpost && values.publicatieDatum === originalDate) {
      values.publicatieDatum = blogpost.publicatieDatum
    }

    setError('')
    setSubmitting(true)

    try {
      if (blogpost) {
        await updateBlogpost(blogpost.id, values)
        setSavedId(blogpost.id)
      } else {
        const created = await createBlogpost(values)
        setSavedId(created.id)
      }
    } catch (requestError) {
      setError(requestError instanceof TypeError
        ? 'De server is niet bereikbaar. Probeer het opnieuw.'
        : requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (savedId !== null) {
    return (
      <>
        <p role="status">{blogpost ? 'Blogpost gewijzigd.' : 'Blogpost aangemaakt.'}</p>
        <Link to={`/blogposts/${savedId}`}>Bekijk de blogpost</Link>
      </>
    )
  }

  return (
    <form onSubmit={handleSubmit}>
      <fieldset disabled={submitting}>
        <legend>Bloggegevens</legend>
        <div>
          <label>Titel <input name="titel" defaultValue={blogpost?.titel ?? ''} required /></label>
        </div>
        <div>
          <label htmlFor="blogpost-inhoud">Inhoud</label>{' '}
          <textarea id="blogpost-inhoud" name="inhoud" rows={6} defaultValue={blogpost?.inhoud ?? ''} required />
        </div>
        <div>
          <label>
            Publicatiedatum <input name="publicatieDatum" type="date" defaultValue={originalDate} required />
          </label>
        </div>
        <button type="submit">Opslaan</button>
      </fieldset>
      {submitting && <p role="status">Blogpost wordt opgeslagen…</p>}
      {error && <p role="alert">{error}</p>}
    </form>
  )
}

export function BlogpostEditorPage({ user, canEditPortfolio }) {
  const { id } = useParams()
  const [result, setResult] = useState(null)

  // Haal bestaande gegevens alleen op bij het bewerken.
  useEffect(() => {
    if (!id || !canEditPortfolio) {
      return
    }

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

    return () => {
      isActive = false
    }
  }, [id, canEditPortfolio])

  let content
  if (user === undefined) {
    content = <p role="status">Aanmeldstatus wordt gecontroleerd…</p>
  } else if (!user) {
    content = <p><Link to="/inloggen">Log in</Link> om blogposts te beheren.</p>
  } else if (!canEditPortfolio) {
    content = <p>Je hebt geen rechten om blogposts te beheren.</p>
  } else if (!id) {
    content = <BlogpostForm key="nieuw" />
  } else if (!result || result.id !== id) {
    content = <p role="status">Blogpost wordt geladen…</p>
  } else if (result.error) {
    content = <p role="alert">De blogpost kon niet worden geladen.</p>
  } else if (!result.blogpost) {
    content = <p>Blogpost niet gevonden.</p>
  } else {
    content = <BlogpostForm key={id} blogpost={result.blogpost} />
  }

  return (
    <main>
      <h1>{id ? 'Blogpost bewerken' : 'Blogpost toevoegen'}</h1>
      {content}
      <p><Link to="/blogposts">Terug naar blogposts</Link></p>
    </main>
  )
}
