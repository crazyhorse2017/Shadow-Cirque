import { eventsPage, upcomingEvents, useSeo } from '../content'
import EventCard from './EventCard'

export default function Events() {
  useSeo('events')
  const upcoming = upcomingEvents()
  return (
    <section>
      <h1>{eventsPage.heading}</h1>
      <p className="muted">{eventsPage.intro}</p>
      {upcoming.length ? (
        <ol className="bill">
          {upcoming.map((event) => <EventCard key={event.slug} event={event} />)}
        </ol>
      ) : (
        <p>{eventsPage.emptyText}</p>
      )}
    </section>
  )
}
