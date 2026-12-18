import { showsPage, upcomingShows, useSeo } from '../content'
import ShowCard from './ShowCard'

export default function Shows() {
  useSeo('shows')
  const upcoming = upcomingShows()
  return (
    <section>
      <h1>{showsPage.heading}</h1>
      <p className="muted">{showsPage.intro}</p>
      {upcoming.length ? (
        <ol className="bill">
          {upcoming.map((s) => <ShowCard key={s.slug} show={s} />)}
        </ol>
      ) : (
        <p>{showsPage.emptyText}</p>
      )}
    </section>
  )
}
