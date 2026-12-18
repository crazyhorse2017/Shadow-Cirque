import { Link } from 'react-router-dom'
import { notFound, useSeo } from '../content'
import Markdown from '../Markdown'

export default function NotFound() {
  useSeo('notFound')
  return (
    <section className="not-found stage">
      <h1>{notFound.heading}</h1>
      <Markdown>{notFound.body}</Markdown>
      <Link className="button" to="/">{notFound.backLabel}</Link>
    </section>
  )
}
