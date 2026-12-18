import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { formatShowDate, settings, shows, showsPage } from '../content'
import Markdown from '../Markdown'
import NotFound from './NotFound'

export default function ShowDetail() {
  const show = shows.find((s) => s.slug === useParams().slug)
  useEffect(() => {
    if (show) document.title = `${show.title} — ${settings.siteName}`
  }, [show])
  if (!show) return <NotFound />
  return (
    <article className="prose">
      <Link to="/shows">← {showsPage.backLabel}</Link>
      {show.image && <img className="wide" src={show.image} alt="" />}
      <h1>{show.title}</h1>
      <p className="muted">{formatShowDate(show.date)} · {show.venue}, {show.city}</p>
      <span className={`badge ${show.status}`}>{showsPage.statusLabels[show.status]}</span>
      <Markdown>{show.description}</Markdown>
      {show.status === 'onSale' && (
        <Link className="button" to={`/book?show=${show.slug}`}>{showsPage.bookLabel}</Link>
      )}
    </article>
  )
}
