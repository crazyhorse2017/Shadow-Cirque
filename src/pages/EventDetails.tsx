import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { formatEventDate, settings, events, eventsPage } from '../content'
import Markdown from '../Markdown'
import NotFound from './NotFound'

export default function EventDetails() {
  const event = events.find((item) => item.slug === useParams().slug)
  useEffect(() => {
    if (!event) return
    document.title = event.seoTitle?.trim() || `${event.title} — ${settings.siteName}`
    document.querySelector('meta[name="description"]')?.setAttribute('content', event.seoDescription?.trim() || event.description)
  }, [event])
  if (!event) return <NotFound />
  return (
    <article className="prose">
      <Link to="/events">← {eventsPage.backLabel}</Link>
      {event.image && <img className="wide" src={event.image} alt="" />}
      <h1>{event.title}</h1>
      <p className="muted">{formatEventDate(event.date)} · {event.venue}, {event.city}</p>
      <Markdown>{event.description}</Markdown>
      {event.status !== 'onSale' ? (
        <span className="stamp">{eventsPage.statusLabels[event.status]}</span>
      ) : event.ticketUrl ? (
        <a className="button" href={event.ticketUrl}>{eventsPage.bookLabel}</a>
      ) : null}
    </article>
  )
}
