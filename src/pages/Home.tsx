import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { home, upcomingEvents, useSeo } from '../content'
import Markdown from '../Markdown'
import EventCard from './EventCard'

export default function Home() {
  useSeo('home')
  const upcoming = upcomingEvents().slice(0, 3)
  const hasHeroImage = Boolean(home.hero.image?.trim())

  const heroTrackRef = useRef<HTMLDivElement>(null)
  const [progress, setProgress] = useState(0)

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

  // Animation curve: fades & rises from 0% -> 65% of the sticky scroll distance
  const reveal = Math.min(1, progress / 0.65)
  const eased = 1 - Math.pow(1 - reveal, 3) // smooth ease-out
  const overlayOpacity = eased * 0.92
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
            height: '220vh', // adjust for slower (260vh) or faster (180vh) scroll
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
            {/* Full-bleed background image */}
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

            {/* Fade-to-black scrim driven by scroll */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'var(--bg)',
                opacity: overlayOpacity,
                pointerEvents: 'none',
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

            {/* Title + CTA rising up from the bottom */}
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
                opacity: eased,
                transform: `translateY(${textTranslateY}px)`,
                willChange: 'transform, opacity',
              }}
            >
              <h1
                style={{
                  maxWidth: '16ch',
                  margin: '0 auto 0.75rem',
                }}
              >
                {home.hero.heading}
              </h1>
              {home.hero.subheading && <p>{home.hero.subheading}</p>}
              <Link
                className="button"
                to="/events"
                style={{
                  marginTop: '0.75rem',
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
