import { Link } from 'react-router-dom'
import { eventDateParts, eventsPage, type Event } from '../content'

// One line of the bill, like a performance listed in a printed programme.
export default function EventCard({ event }: { event: Event }) {
  const { day, month, weekdayTime } = eventDateParts(event.date)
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
      </div>
      {event.status !== 'onSale' ? (
        <span className="stamp">{eventsPage.statusLabels[event.status]}</span>
      ) : event.ticketUrl ? (
        <a className="button" href={event.ticketUrl}>{eventsPage.bookLabel}</a>
      ) : null}
    </li>
  )
}
