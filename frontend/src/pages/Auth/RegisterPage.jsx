import { useState } from 'react'
import { Link } from 'react-router'
import { register } from '../../api/auth.js'

export function RegisterPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [registered, setRegistered] = useState(false)
  const [error, setError] = useState(null)

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitting(true)
    setError(null)

    try {
      await register(email.trim(), password)

      // Toon de bevestiging zodra het account is aangemaakt.
      setPassword('')
      setRegistered(true)
    } catch (requestError) {
      setError({
        message: requestError instanceof TypeError
          ? 'De server is niet bereikbaar. Probeer het opnieuw.'
          : requestError.message,
        fouten: requestError.fouten ?? [],
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main>
      <h1>Registreren</h1>

      {registered ? (
        <p role="status">Registratie gelukt. Je kunt nu inloggen.</p>
      ) : (
        <form onSubmit={handleSubmit}>
          <div>
            <label htmlFor="register-email">E-mailadres</label>{' '}
            <input
              id="register-email"
              name="email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              maxLength={256}
              required
              disabled={submitting}
            />
          </div>

          <div>
            <label htmlFor="register-password">Wachtwoord</label>{' '}
            <input
              id="register-password"
              name="password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              disabled={submitting}
            />
          </div>

          <button type="submit" disabled={submitting}>Registreren</button>

          {submitting && <p role="status">Even geduld…</p>}
          {error && (
            <div role="alert">
              <p>{error.message}</p>
              {error.fouten.length > 0 && (
                <ul>
                  {error.fouten.map((fout) => (
                    <li key={fout}>{fout}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </form>
      )}

      <Link to="/inloggen">Naar inloggen</Link>
    </main>
  )
}
