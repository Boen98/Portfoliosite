import { useState } from 'react'

export function ProjectForm({ project, onSave }) {
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const date = project?.datum?.slice(0, 10) ?? ''

  async function handleSubmit(event) {
    event.preventDefault()

    // Lees de velden via hun name-attribuut.
    const fields = new FormData(event.currentTarget)
    const values = {
      titel: fields.get('titel').trim(),
      beschrijving: fields.get('beschrijving').trim(),
      datum: fields.get('datum'),
      categorie: fields.get('categorie').trim(),
      gitHubUrl: fields.get('gitHubUrl').trim(),
    }

    if (!values.titel || !values.beschrijving) {
      setError('Vul een titel en een beschrijving in.')
      return
    }

    // Bewaar het oorspronkelijke tijdstip als de datum niet is gewijzigd.
    if (project && values.datum === date) {
      values.datum = project.datum
    }

    setError('')
    setSubmitting(true)

    try {
      await onSave(values)
    } catch (requestError) {
      setError(requestError instanceof TypeError
        ? 'De server is niet bereikbaar. Probeer het opnieuw.'
        : requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <fieldset disabled={submitting}>
        <legend>Projectgegevens</legend>
        <div>
          <label>Titel <input name="titel" defaultValue={project?.titel ?? ''} required /></label>
        </div>
        <div>
          <label htmlFor="project-beschrijving">Beschrijving</label>{' '}
          <textarea id="project-beschrijving" name="beschrijving" defaultValue={project?.beschrijving ?? ''} required />
        </div>
        <div>
          <label>Datum <input name="datum" type="date" defaultValue={date} required /></label>
        </div>
        <div>
          <label>Categorie (optioneel) <input name="categorie" defaultValue={project?.categorie ?? ''} /></label>
        </div>
        <div>
          <label>GitHub-link (optioneel) <input name="gitHubUrl" type="url" defaultValue={project?.gitHubUrl ?? ''} /></label>
        </div>
        <button type="submit">Opslaan</button>
      </fieldset>

      {submitting && <p role="status">Project wordt opgeslagen…</p>}
      {error && <p role="alert">{error}</p>}
    </form>
  )
}
