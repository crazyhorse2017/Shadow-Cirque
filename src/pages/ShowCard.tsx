import { Link } from 'react-router-dom'
import { showDateParts, showsPage, type Show } from '../content'

// One line of the bill, like a performance listed in a printed programme.
export default function ShowCard({ show }: { show: Show }) {
  const { day, month, weekdayTime } = showDateParts(show.date)
  return (
    <li className="bill-row">
      <time className="bill-date" dateTime={show.date}>
        <span className="bill-day">{day}</span>
        <span className="bill-month">{month}</span>
      </time>
      <div className="bill-what">
        <h3><Link to={`/shows/${show.slug}`}>{show.title}</Link></h3>
        <p className="muted">{show.venue}, {show.city}</p>
        <p className="muted">{weekdayTime}</p>
      </div>
      {show.status !== 'onSale' ? (
        <span className="stamp">{showsPage.statusLabels[show.status]}</span>
      ) : show.ticketUrl ? (
        <a className="button" href={show.ticketUrl}>{showsPage.bookLabel}</a>
      ) : null}
    </li>
  )
}
