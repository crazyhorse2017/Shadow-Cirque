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
      <Markdown>{show.description}</Markdown>
      {show.status !== 'onSale' ? (
        <span className="stamp">{showsPage.statusLabels[show.status]}</span>
      ) : show.ticketUrl ? (
        <a className="button" href={show.ticketUrl}>{showsPage.bookLabel}</a>
      ) : null}
    </article>
  )
}
