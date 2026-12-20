import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { home, upcomingEvents, useSeo } from '../content'
import Markdown from '../Markdown'
import EventCard from './EventCard'

function isTodayOrFuture(event: { date?: string; startDate?: string }) {
  const raw = event.date ?? event.startDate
  if (!raw) return false

  // Parse YYYY-MM-DD as local midnight to avoid UTC off-by-one shifts
  const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw.trim())
  const eventDate = dateOnlyMatch
    ? new Date(
        Number(dateOnlyMatch[1]),
        Number(dateOnlyMatch[2]) - 1,
        Number(dateOnlyMatch[3])
      )
    : new Date(raw)

  if (Number.isNaN(eventDate.getTime())) return false

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const eventDay = new Date(eventDate)
  eventDay.setHours(0, 0, 0, 0)

  return eventDay >= today
}

export default function Home() {
  useSeo('home')
  const upcoming = upcomingEvents()
    .filter((event) => isTodayOrFuture(event))
    .slice(0, 3)

  const hasHeroImage = Boolean(home.hero.image?.trim())

  const heroTrackRef = useRef<HTMLDivElement>(null)
  const [progress, setProgress] = useState(0)

  // Prevent horizontal scrollbar caused by full-bleed 100vw breakout
  // (uses clip instead of hidden so position: sticky continues to work)
  useEffect(() => {
    const prevHtmlOverflow = document.documentElement.style.overflowX
    const prevBodyOverflow = document.body.style.overflowX
    document.documentElement.style.overflowX = 'clip'
    document.body.style.overflowX = 'clip'
    return () => {
      document.documentElement.style.overflowX = prevHtmlOverflow
      document.body.style.overflowX = prevBodyOverflow
    }
  }, [])

  useEffect(() => {
    if (!hasHeroImage) return

    const handleScroll = () => {
      const el = heroTrackRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const totalScrollable = el.offsetHeight - window.innerHeight
      if (totalScrollable <= 0) return

      const raw = -rect.top / totalScrollable
      setProgress(Math.min(1, Math.max(0, raw)))
    }

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('resize', handleScroll)
    return () => {
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', handleScroll)
    }
  }, [hasHeroImage])

  // Split "Foundation" onto its own second line if present in the heading
  const renderHeading = (heading: string) => {
    const match = heading.match(/^(.*?)\s+(Foundation)$/i)
    if (!match) {
      return heading
    }
    return (
      <>
        <span style={{ display: 'block', color: '#ffffff' }}>{match[1]}</span>
        <span style={{ display: 'block', color: 'rgba(255, 255, 255, 0.72)' }}>
          {match[2]}
        </span>
      </>
    )
  }

  // Animation curve: slides & fades in from 0% -> 65% of the sticky scroll distance
  const reveal = Math.min(1, progress / 0.65)
  const eased = 1 - Math.pow(1 - reveal, 3) // smooth ease-out
  const textTranslateY = (1 - eased) * 80 // rises 80px from bottom

  return (
    <>
      {hasHeroImage ? (
        <div
          ref={heroTrackRef}
          style={{
            position: 'relative',
            width: '100vw',
            marginLeft: 'calc(50% - 50vw)',
            marginTop: '-3rem', // match your <main> top padding if needed
            height: '220vh',
          }}
        >
          <section
            className="hero"
            style={{
              position: 'sticky',
              top: 0,
              height: '100svh',
              width: '100%',
              padding: 0,
              margin: 0,
              borderRadius: 0,
              overflow: 'hidden',
              background: 'var(--bg)',
            }}
          >
            {/* Full-bleed background image — stays crisp with no fade overlay */}
            <img
              src={home.hero.image}
              alt=""
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'center top',
              }}
            />

            {/* Bottom edge blend into the main page body */}
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                bottom: 0,
                height: '25%',
                background: 'linear-gradient(to bottom, transparent, var(--bg))',
                pointerEvents: 'none',
              }}
            />

            {/* Title + CTA positioned in the dark right side, rising from the bottom */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-end',
                justifyContent: 'center',
                textAlign: 'right',
                padding: '1.5rem clamp(1.5rem, 6vw, 6rem)',
                opacity: eased,
                transform: `translateY(${textTranslateY}px)`,
                willChange: 'transform, opacity',
              }}
            >
              <h1
                style={{
                  fontSize: 'clamp(1.9rem, 3.6vw, 3.25rem)',
                  lineHeight: 1.08,
                  margin: '0 0 0.75rem',
                  textShadow: '0 4px 24px rgba(0, 0, 0, 0.85)',
                }}
              >
                {renderHeading(home.hero.heading)}
              </h1>
              {home.hero.subheading && (
                <p
                  style={{
                    maxWidth: '34ch',
                    margin: '0 0 1rem',
                    textShadow: '0 2px 12px rgba(0, 0, 0, 0.85)',
                  }}
                >
                  {home.hero.subheading}
                </p>
              )}
              <Link
                className="button"
                to="/events"
                style={{
                  pointerEvents: eased > 0.25 ? 'auto' : 'none',
                }}
              >
                {home.hero.buttonLabel}
              </Link>
            </div>
          </section>
        </div>
      ) : (
        <section className="hero stage">
          <h1>{home.hero.heading}</h1>
          <p>{home.hero.subheading}</p>
          <Link className="button" to="/events">
            {home.hero.buttonLabel}
          </Link>
        </section>
      )}

      <section className="prose">
        <Markdown>{home.intro}</Markdown>
      </section>

      <section>
        <h2>{home.upcomingHeading}</h2>
        {upcoming.length > 0 ? (
          <>
            <ol className="bill">
              {upcoming.map((event) => (
                <EventCard key={event.slug} event={event} />
              ))}
            </ol>
            <Link to="/events">{home.viewAllLabel}</Link>
          </>
        ) : (
          <div style={{ padding: '1rem 0 0.5rem' }}>
            <p style={{ marginBottom: '1.25rem', color: 'var(--muted-text, #aba89c)' }}>
              There are no upcoming events.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.9rem' }}>
              <Link className="button" to="/gallery">
                View gallery
              </Link>
              <Link
                to="/events"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '0.6rem 1.25rem',
                  border: '1px solid var(--border, #2e2e30)',
                  borderRadius: '4px',
                  color: 'var(--primary-text, #fffdf0)',
                  textDecoration: 'none',
                  background: 'transparent',
                }}
              >
                Past events
              </Link>
            </div>
          </div>
        )}
      </section>
    </>
  )
}
