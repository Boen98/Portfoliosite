// Stuur een POST-verzoek met JSON naar de auth API.
function postAuth(action, data = {}) {
  return fetch(`/api/auth/${action}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
}

export async function register(email, password) {
  const response = await postAuth('register', { email, password })

  if (response.status === 400) {
    const data = await response.json().catch(() => null)
    // Bewaar de algemene melding en de afzonderlijke fouten.
    const error = new Error(data?.melding || 'Controleer je e-mailadres en wachtwoord.')
    error.fouten = Array.isArray(data?.fouten) ? data.fouten : []
    throw error
  }

  if (!response.ok) {
    throw new Error('Registreren is niet gelukt. Probeer het opnieuw.')
  }
}

export async function login(email, password) {
  const response = await postAuth('login', { email, password })

  if (response.status === 401) {
    throw new Error('Je e-mailadres of wachtwoord is onjuist.')
  }

  if (response.status === 400) {
    throw new Error('Vul je e-mailadres en wachtwoord in.')
  }

  if (!response.ok) {
    throw new Error('Inloggen is niet gelukt. Probeer het opnieuw.')
  }

  // Lees de gebruiker en rollen nadat de cookie is gezet.
  return getCurrentUser()
}

// De browser stuurt de aanmeldcookie automatisch mee.
export async function getCurrentUser() {
  const response = await fetch('/api/auth/me', { method: 'GET', cache: 'no-store' })

  if (response.status === 200) {
    return response.json()
  }

  if (response.status === 401) {
    return null
  }

  throw new Error('De aanmeldstatus kon niet worden opgehaald.')
}

export async function logout() {
  const response = await postAuth('logout')

  if (!response.ok && response.status !== 401) {
    throw new Error('Uitloggen is niet gelukt. Probeer het opnieuw.')
  }

}
