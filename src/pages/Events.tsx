import { eventsPage, pastEvents, upcomingEvents, useSeo } from '../content'
import EventCard from './EventCard'

export default function Events() {
  useSeo('events')
  const upcoming = upcomingEvents()
  const past = pastEvents()
  const pastHeading =
    (eventsPage as { pastHeading?: string }).pastHeading?.trim() || 'Past events'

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
        <section id="past-events" aria-labelledby="past-events-heading" style={{ marginTop: '3.25rem' }}>
          <h2 id="past-events-heading">{pastHeading}</h2>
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