import { Link } from 'react-router-dom'
import { home, upcomingEvents, useSeo } from '../content'
import Markdown from '../Markdown'
import EventCard from './EventCard'

export default function Home() {
  useSeo('home')
  const upcoming = upcomingEvents().slice(0, 3)
  return (
    <>
      <section className="hero stage" style={home.hero.image ? { backgroundImage: `linear-gradient(color-mix(in srgb, var(--bg) 60%, transparent), color-mix(in srgb, var(--bg) 60%, transparent)), url(${home.hero.image})` } : undefined}>
        <h1>{home.hero.heading}</h1>
        <p>{home.hero.subheading}</p>
        <Link className="button" to="/events">{home.hero.buttonLabel}</Link>
      </section>
      <section className="prose">
        <Markdown>{home.intro}</Markdown>
      </section>
      {upcoming.length > 0 && (
        <section>
          <h2>{home.upcomingHeading}</h2>
          <ol className="bill">
            {upcoming.map((event) => <EventCard key={event.slug} event={event} />)}
          </ol>
          <Link to="/events">{home.viewAllLabel}</Link>
        </section>
      )}
    </>
  )
}
