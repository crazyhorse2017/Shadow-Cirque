import { Link } from 'react-router-dom'
import { home, upcomingShows, useSeo } from '../content'
import Markdown from '../Markdown'
import ShowCard from './ShowCard'

export default function Home() {
  useSeo('home')
  const upcoming = upcomingShows().slice(0, 3)
  return (
    <>
      <section className="hero" style={home.hero.image ? { backgroundImage: `linear-gradient(color-mix(in srgb, var(--bg) 60%, transparent), color-mix(in srgb, var(--bg) 60%, transparent)), url(${home.hero.image})` } : undefined}>
        <h1>{home.hero.heading}</h1>
        <p>{home.hero.subheading}</p>
        <Link className="button" to="/shows">{home.hero.buttonLabel}</Link>
      </section>
      <section className="prose">
        <Markdown>{home.intro}</Markdown>
      </section>
      {upcoming.length > 0 && (
        <section>
          <h2>{home.upcomingHeading}</h2>
          <div className="show-list">
            {upcoming.map((s) => <ShowCard key={s.slug} show={s} />)}
          </div>
          <Link to="/shows">{home.viewAllLabel}</Link>
        </section>
      )}
    </>
  )
}
