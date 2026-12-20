import { Link } from 'react-router-dom'
import { home, upcomingEvents, useSeo } from '../content'
import Markdown from '../Markdown'
import EventCard from './EventCard'

export default function Home() {
  useSeo('home')
  const upcoming = upcomingEvents().slice(0, 3)
  const hasHeroImage = Boolean(home.hero.image?.trim())

  return (
    <>
      <section
        className={hasHeroImage ? 'hero' : 'hero stage'}
        style={
          hasHeroImage
            ? {
                position: 'relative',
                width: '100vw',
                marginLeft: 'calc(50% - 50vw)',
                padding: 0,
                borderRadius: 0,
                overflow: 'hidden',
              }
            : undefined
        }
      >
        {hasHeroImage ? (
          <>
            <img
              src={home.hero.image}
              alt=""
              style={{
                display: 'block',
                width: '100%',
                height: 'auto',
              }}
            />
            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
                padding: '1.5rem',
              }}
            >
              <h1>{home.hero.heading}</h1>
              <p>{home.hero.subheading}</p>
              <Link className="button" to="/events">
                {home.hero.buttonLabel}
              </Link>
            </div>
          </>
        ) : (
          <>
            <h1>{home.hero.heading}</h1>
            <p>{home.hero.subheading}</p>
            <Link className="button" to="/events">
              {home.hero.buttonLabel}
            </Link>
          </>
        )}
      </section>
      <section className="prose">
        <Markdown>{home.intro}</Markdown>
      </section>
      {upcoming.length > 0 && (
        <section>
          <h2>{home.upcomingHeading}</h2>
          <ol className="bill">
            {upcoming.map((event) => (
              <EventCard key={event.slug} event={event} />
            ))}
          </ol>
          <Link to="/events">{home.viewAllLabel}</Link>
        </section>
      )}
    </>
  )
}
