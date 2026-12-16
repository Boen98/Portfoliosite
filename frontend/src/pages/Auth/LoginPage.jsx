import { useState } from 'react'
import { Link, Navigate } from 'react-router'
import { login } from '../../api/auth.js'

export function LoginPage({ user, onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  // Wacht tot de controle van de aanmeldcookie klaar is.
  if (user === undefined) {
    return (
      <main>
        <p role="status">Aanmeldstatus wordt gecontroleerd…</p>
      </main>
    )
  }

  if (user) {
    return <Navigate to="/" replace />
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      const currentUser = await login(email.trim(), password)
      if (!currentUser) {
        throw new Error('De aanmeldsessie kon niet worden gestart.')
      }

      onLogin(currentUser)
    } catch (requestError) {
      if (requestError instanceof TypeError || requestError instanceof SyntaxError) {
        setError('De server reageert niet zoals verwacht. Probeer het opnieuw.')
      } else {
        setError(requestError.message)
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main>
      <h1>Inloggen</h1>
      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="auth-email">E-mailadres</label>{' '}
          <input
            id="auth-email"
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
          <label htmlFor="auth-password">Wachtwoord</label>{' '}
          <input
            id="auth-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            disabled={submitting}
          />
        </div>

        <button type="submit" disabled={submitting}>Inloggen</button>
      </form>

      {submitting && <p role="status">Even geduld…</p>}
      {error && <p role="alert">{error}</p>}

      <Link to="/registreren">Account aanmaken</Link>
    </main>
  )
}
