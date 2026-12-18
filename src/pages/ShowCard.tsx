import { Link } from 'react-router-dom'
import { formatShowDate, showsPage, type Show } from '../content'

export default function ShowCard({ show }: { show: Show }) {
  return (
    <article className="card show-card">
      {show.image && <img src={show.image} alt="" />}
      <div>
        <h3>{show.title}</h3>
        <p className="muted">{formatShowDate(show.date)}</p>
        <p className="muted">{show.venue}, {show.city}</p>
        <span className={`badge ${show.status}`}>{showsPage.statusLabels[show.status]}</span>
      </div>
      <div className="actions">
        <Link to={`/shows/${show.slug}`}>{showsPage.detailsLabel}</Link>
        {show.status === 'onSale' && (
          <Link className="button" to={`/book?show=${show.slug}`}>{showsPage.bookLabel}</Link>
        )}
      </div>
    </article>
  )
}
