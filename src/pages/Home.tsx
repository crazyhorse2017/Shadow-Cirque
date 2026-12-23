import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { home, upcomingEvents, useSeo } from '../content'
import Markdown from '../Markdown'
import EventCard from './EventCard'

type HeroConfig = {
  heading: string
  subheading?: string
  image?: string
  aspectRatio?: '16/9' | '21/9' | '100vh'
  objectPosition?: string
  textAlign?: 'left' | 'center' | 'right'
  overlayOpacity?: number
  buttonLabel: string
  secondaryButtonLabel?: string
}

export default function Home() {
  useSeo('home')
  const upcoming = upcomingEvents().slice(0, 3)

  const heroCfg = home.hero as HeroConfig
  const hasHeroImage = Boolean(heroCfg.image?.trim())
  const textAlign = heroCfg.textAlign ?? 'right'
  const objectPosition = heroCfg.objectPosition ?? 'center top'
  const overlayOpacity = Math.max(0, Math.min(100, heroCfg.overlayOpacity ?? 0)) / 100
  const alignItems =
    textAlign === 'left' ? 'flex-start' : textAlign === 'center' ? 'center' : 'flex-end'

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

  const scrollPastHero = () => {
    const next = document.getElementById('home-content')
    if (next) {
      next.scrollIntoView({ behavior: 'smooth', block: 'start' })
    } else if (heroTrackRef.current) {
      const trackBottom =
        heroTrackRef.current.getBoundingClientRect().bottom + window.scrollY
      window.scrollTo({ top: trackBottom, behavior: 'smooth' })
    } else {
      window.scrollTo({ top: window.innerHeight * 0.9, behavior: 'smooth' })
    }
  }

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

  // Scroll cue fades out gently once the user starts scrolling
  const scrollCueOpacity = Math.max(0, 1 - progress / 0.25)

  return (
    <>
      {hasHeroImage ? (
        <div
          ref={heroTrackRef}
          style={{
            position: 'relative',
            width: '100vw',
            marginLeft: 'calc(50% - 50vw)',
            marginTop: '-3rem',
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
            <img
              src={heroCfg.image}
              alt=""
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition,
              }}
            />

            {overlayOpacity > 0 && (
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: `rgba(0, 0, 0, ${overlayOpacity})`,
                  pointerEvents: 'none',
                }}
              />
            )}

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

            {/* Title + CTA */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                flexDirection: 'column',
                alignItems,
                justifyContent: 'center',
                textAlign,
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
                {renderHeading(heroCfg.heading)}
              </h1>
              {heroCfg.subheading && (
                <p
                  style={{
                    maxWidth: '34ch',
                    margin: textAlign === 'center' ? '0 auto 1rem' : '0 0 1rem',
                    textShadow: '0 2px 12px rgba(0, 0, 0, 0.85)',
                  }}
                >
                  {heroCfg.subheading}
                </p>
              )}
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '0.75rem',
                  justifyContent: alignItems,
                  pointerEvents: eased > 0.25 ? 'auto' : 'none',
                }}
              >
                <Link className="button home-cta-primary" to="/events">
                  {heroCfg.buttonLabel}
                </Link>
                {heroCfg.secondaryButtonLabel?.trim() && (
                  <Link className="home-cta-secondary" to="/gallery">
                    {heroCfg.secondaryButtonLabel}
                  </Link>
                )}
              </div>
            </div>

            {/* Animated clickable scroll indicator */}
            <button
              type="button"
              className="hero-scroll-indicator"
              aria-label="Scroll past homepage banner"
              onClick={scrollPastHero}
              style={{
                opacity: scrollCueOpacity,
                pointerEvents: scrollCueOpacity > 0.1 ? 'auto' : 'none',
                transition:
                  'opacity 220ms ease, border-color 220ms ease, color 220ms ease, background-color 220ms ease, box-shadow 220ms ease',
              }}
            >
              <span className="hero-scroll-label">Scroll</span>
              <svg
                className="hero-scroll-chevron"
                viewBox="0 0 24 24"
                width="20"
                height="20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>
          </section>
        </div>
      ) : (
        <section className="hero stage">
          <h1>{heroCfg.heading}</h1>
          <p>{heroCfg.subheading}</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', justifyContent: 'center' }}>
            <Link className="button home-cta-primary" to="/events">
              {heroCfg.buttonLabel}
            </Link>
            {heroCfg.secondaryButtonLabel?.trim() && (
              <Link className="home-cta-secondary" to="/gallery">
                {heroCfg.secondaryButtonLabel}
              </Link>
            )}
          </div>
          <button
            type="button"
            className="hero-scroll-indicator"
            aria-label="Scroll past homepage banner"
            onClick={scrollPastHero}
          >
            <span className="hero-scroll-label">Scroll</span>
            <svg
              className="hero-scroll-chevron"
              viewBox="0 0 24 24"
              width="20"
              height="20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>
        </section>
      )}

      <section id="home-content" className="prose" style={{ scrollMarginTop: '5rem' }}>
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
              <Link className="button home-cta-primary" to="/gallery">
                View gallery
              </Link>
              <Link className="home-cta-secondary" to="/events">
                Past events
              </Link>
            </div>
          </div>
        )}
      </section>
    </>
  )
}
