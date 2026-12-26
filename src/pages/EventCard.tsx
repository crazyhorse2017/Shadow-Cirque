import { Link } from 'react-router-dom'
import { eventDateParts, eventsPage, normalizeSponsors, type Event } from '../content'

function isPastEvent(date: string) {
  const now = new Date()
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  return date.slice(0, 10) < today
}

function formatPastDate(date: string) {
  const [y, m, d] = date.split(/[-T:]/).map(Number)
  return new Date(y, m - 1, d).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export default function EventCard({ event }: { event: Event }) {
  const past = isPastEvent(event.date)

  if (past) {
    return (
      <li
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'baseline',
          justifyContent: 'space-between',
          gap: '0.35rem 1.5rem',
          padding: '0.9rem 0',
          borderBottom: '1px solid var(--border)',
          opacity: 0.72,
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '0.35rem 0.9rem' }}>
          <Link
            to={`/events/${event.slug}`}
            style={{
              fontFamily: 'var(--font-display), Georgia, serif',
              fontSize: '1.1rem',
              color: 'var(--primary-text)',
              textDecoration: 'none',
            }}
          >
            {event.title}
          </Link>
          <span className="muted" style={{ fontSize: '0.92rem' }}>
            {event.venue}, {event.city}
          </span>
        </div>

        <time
          dateTime={event.date}
          className="muted"
          style={{
            fontSize: '0.88rem',
            letterSpacing: '0.04em',
            whiteSpace: 'nowrap',
            fontVariantNumeric: 'lining-nums tabular-nums',
          }}
        >
          {formatPastDate(event.date)}
        </time>
      </li>
    )
  }

  const { day, month, weekdayTime } = eventDateParts(event.date)
  const sponsors = normalizeSponsors(event.sponsors)

  return (
    <li className="bill-row">
      <time className="bill-date" dateTime={event.date}>
        <span className="bill-day">{day}</span>
        <span className="bill-month">{month}</span>
      </time>
      <div className="bill-what">
        <h3><Link to={`/events/${event.slug}`}>{event.title}</Link></h3>
        <p className="muted">{event.venue}, {event.city}</p>
        <p className="muted">{weekdayTime}</p>
        {sponsors.length > 0 && (
          <div className="bill-sponsors" aria-label="Event sponsors">
            <span className="bill-sponsors-label">Sponsored by</span>
            <ul className="bill-sponsors-list">
              {sponsors.map((sponsor, index) => (
                <li
                  key={`${sponsor.name || ''}-${sponsor.logo || ''}-${index}`}
                  className="bill-sponsor-chip"
                  title={sponsor.name || undefined}
                >
                  {sponsor.logo ? (
                    <img
                      src={sponsor.logo}
                      alt={sponsor.name || `Sponsor ${index + 1}`}
                      loading="lazy"
                      className="bill-sponsor-logo"
                    />
                  ) : (
                    <span className="bill-sponsor-text">{sponsor.name}</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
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