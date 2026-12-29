import { Link } from 'react-router-dom'
import {
  eventDateParts,
  eventsPage,
  formatPastEventDate,
  formatSponsorNames,
  isPastEvent,
  normalizeSponsors,
  type Event,
} from '../content'

export default function EventCard({ event }: { event: Event }) {
  const past = isPastEvent(event)

  if (past) {
    return (
      <li className="past-event-row">
        <div className="past-event-main">
          <Link to={`/events/${event.slug}`} className="past-event-title">
            {event.title}
          </Link>
          <span className="muted past-event-venue">
            {event.venue}, {event.city}
          </span>
        </div>

        <time dateTime={event.date} className="muted past-event-date">
          {formatPastEventDate(event)}
        </time>
      </li>
    )
  }

  const { day, month, weekdayTime, isRange } = eventDateParts(event)
  const sponsors = normalizeSponsors(event.sponsors)
  const fullSponsorNames = sponsors
    .map((s) => s.name?.trim())
    .filter((n): n is string => Boolean(n))
    .join(', ')
  const sponsorSummary = formatSponsorNames(sponsors, 30)

  return (
    <li className="bill-row">
      <time className="bill-date" dateTime={event.date}>
        <span className={`bill-day${isRange ? ' bill-day--range' : ''}`}>{day}</span>
        <span className="bill-month">{month}</span>
      </time>
      <div className="bill-what">
        <h3><Link to={`/events/${event.slug}`}>{event.title}</Link></h3>
        <p className="muted">{event.venue}, {event.city}</p>
        <p className="muted">{weekdayTime}</p>
        {sponsorSummary && (
          <p className="bill-sponsors" title={fullSponsorNames}>
            <span className="bill-sponsors-label">SPONSORED BY: </span>
            <span className="bill-sponsors-names">{sponsorSummary}</span>
          </p>
        )}
      </div>
      {event.status !== 'onSale' ? (
        <span className="stamp">{eventsPage.statusLabels[event.status]}</span>
      ) : event.ticketUrl ? (
        <a className="button" href={event.ticketUrl}>{eventsPage.bookLabel}</a>
      ) : null}
    </li>
  )
}