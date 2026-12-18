import { Link } from 'react-router-dom'
import { notFound, useSeo } from '../content'
import Markdown from '../Markdown'

export default function NotFound() {
  useSeo('notFound')
  return (
    <section className="prose">
      <h1>{notFound.heading}</h1>
      <Markdown>{notFound.body}</Markdown>
      <Link to="/">{notFound.backLabel}</Link>
    </section>
  )
}
