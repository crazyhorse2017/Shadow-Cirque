import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { formatEventDate, settings, events, eventsPage } from '../content'
import Markdown from '../Markdown'
import NotFound from './NotFound'

function isPastEvent(date: string) {
  const now = new Date()
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  return date.slice(0, 10) < today
}

export default function EventDetails() {
  const { slug } = useParams()
  const event = events.find((item) => item.slug === slug)

  useEffect(() => {
    if (!event) return
    document.title = event.seoTitle?.trim() || `${event.title} — ${settings.siteName}`
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute('content', event.seoDescription?.trim() || event.description)
  }, [event])

  if (!event) return <NotFound />

  const past = isPastEvent(event.date)

  return (
    <article className="prose">
      <Link
        to="/events"
        style={{
          display: 'inline-block',
          position: 'relative',
          zIndex: 1,
          marginBottom: '1.5rem',
        }}
      >
        ← {eventsPage.backLabel}
      </Link>
      {event.image && <img className="wide" src={event.image} alt="" />}
      <h1>{event.title}</h1>
      <p className="muted">
        {formatEventDate(event.date)} · {event.venue}, {event.city}
      </p>
      <Markdown>{event.description}</Markdown>
      {!past && (
        event.status !== 'onSale' ? (
          <span className="stamp">{eventsPage.statusLabels[event.status]}</span>
        ) : event.ticketUrl ? (
          <a className="button" href={event.ticketUrl}>{eventsPage.bookLabel}</a>
        ) : null
      )}
    </article>
  )
}