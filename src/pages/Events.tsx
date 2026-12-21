import { events, eventsPage, upcomingEvents, useSeo } from '../content'
import EventCard from './EventCard'

export default function Events() {
  useSeo('events')
  const upcoming = upcomingEvents()
  const upcomingSlugs = new Set(upcoming.map((e) => e.slug))
  const past = events
    .filter((event) => !upcomingSlugs.has(event.slug))
    .reverse()

  return (
    <>
      <section>
        <h1>{eventsPage.heading}</h1>
        {eventsPage.intro?.trim() && <p className="muted">{eventsPage.intro}</p>}
        {upcoming.length > 0 ? (
          <ol className="bill">
            {upcoming.map((event) => (
              <EventCard key={event.slug} event={event} />
            ))}
          </ol>
        ) : (
          <p>{eventsPage.emptyText}</p>
        )}
      </section>

      {past.length > 0 && (
        <section>
          <h2>Past events</h2>
          <ol className="bill">
            {past.map((event) => (
              <EventCard key={event.slug} event={event} />
            ))}
          </ol>
        </section>
      )}
    </>
  )
}