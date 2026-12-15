import { Link, useParams } from 'react-router'

export function ProjectDetailPage() {
  const { id } = useParams()

  return (
    <main>
      <h1>Project {id}</h1>
      <Link to="/">Terug naar projecten</Link>
    </main>
  )
}