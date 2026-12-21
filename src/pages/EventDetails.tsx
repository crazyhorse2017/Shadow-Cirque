import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { formatEventDate, settings, events, eventsPage } from '../content'
import Markdown from '../Markdown'
import NotFound from './NotFound'

function isPastEvent(date: string) {
  const now = new Date()
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  return date.slice(0, 10) < today
}

function ChevronLeft() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m15 18-6-6 6-6" />
    </svg>
  )
}

function ChevronRight() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m9 18 6-6-6-6" />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  )
}

export default function EventDetails() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const event = events.find((item) => item.slug === slug)
  const stripRef = useRef<HTMLDivElement>(null)
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

  const gallery = (event?.gallery ?? []).filter(Boolean)

  useEffect(() => {
    if (!event) return
    document.title = event.seoTitle?.trim() || `${event.title} — ${settings.siteName}`
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute('content', event.seoDescription?.trim() || event.description)
  }, [event])

  useEffect(() => {
    if (lightboxIndex === null || gallery.length === 0) return

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null)
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % gallery.length))
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + gallery.length) % gallery.length
        )
      }
    }

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [lightboxIndex, gallery.length])

  if (!event) return <NotFound />

  const past = isPastEvent(event.date)

  const scrollStrip = (direction: -1 | 1) => {
    const el = stripRef.current
    if (!el) return
    el.scrollBy({ left: direction * Math.max(el.clientWidth * 0.75, 240), behavior: 'smooth' })
  }

  const showPrev = () =>
    setLightboxIndex((prev) =>
      prev === null ? null : (prev - 1 + gallery.length) % gallery.length
    )

  const showNext = () =>
    setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % gallery.length))

  const arrowBtnStyle = {
    background: 'rgba(12, 12, 12, 0.78)',
    color: '#fff',
    border: '1px solid rgba(255, 255, 255, 0.2)',
    borderRadius: '999px',
    width: '38px',
    height: '38px',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    flexShrink: 0,
    padding: 0,
  } as const

  return (
    <article className="prose">
      {event.image && <img className="wide" src={event.image} alt="" />}
      <h1>{event.title}</h1>
      <p className="muted">
        {formatEventDate(event.date)} · {event.venue}, {event.city}
      </p>
      <Markdown>{event.description}</Markdown>

      {gallery.length > 0 && (
        <section style={{ marginTop: '2.25rem' }} aria-label="Event photos">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.6rem',
            }}
          >
            <button
              type="button"
              onClick={() => scrollStrip(-1)}
              aria-label="Scroll photos left"
              style={arrowBtnStyle}
            >
              <ChevronLeft />
            </button>

            <div
              ref={stripRef}
              style={{
                display: 'flex',
                flexWrap: 'nowrap',
                gap: '0.75rem',
                overflowX: 'auto',
                scrollSnapType: 'x mandatory',
                scrollbarWidth: 'none',
                flex: 1,
                padding: '0.15rem 0',
              }}
            >
              {gallery.map((src, index) => (
                <button
                  key={`${src}-${index}`}
                  type="button"
                  onClick={() => setLightboxIndex(index)}
                  aria-label={`Open photo ${index + 1} of ${gallery.length}`}
                  style={{
                    flex: '0 0 auto',
                    width: '210px',
                    height: '140px',
                    padding: 0,
                    border: '1px solid var(--border)',
                    borderRadius: '4px',
                    overflow: 'hidden',
                    background: 'transparent',
                    cursor: 'pointer',
                    scrollSnapAlign: 'start',
                  }}
                >
                  <img
                    src={src}
                    alt={`${event.title} photo ${index + 1}`}
                    loading="lazy"
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      display: 'block',
                      margin: 0,
                    }}
                  />
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => scrollStrip(1)}
              aria-label="Scroll photos right"
              style={arrowBtnStyle}
            >
              <ChevronRight />
            </button>
          </div>
        </section>
      )}

      {!past && (
        <div style={{ marginTop: '2rem' }}>
          {event.status !== 'onSale' ? (
            <span className="stamp">{eventsPage.statusLabels[event.status]}</span>
          ) : event.ticketUrl ? (
            <a className="button" href={event.ticketUrl}>
              {eventsPage.bookLabel}
            </a>
          ) : null}
        </div>
      )}

      <div
        style={{
          marginTop: '2.5rem',
          paddingTop: '1.5rem',
          borderTop: '1px solid var(--border)',
        }}
      >
        <button
          type="button"
          onClick={() => navigate('/events')}
          style={{
            background: 'none',
            border: 'none',
            padding: 0,
            color: 'var(--accent)',
            font: 'inherit',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
          }}
        >
          ← {eventsPage.backLabel}
        </button>
      </div>

      {lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Photo preview"
          onClick={() => setLightboxIndex(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            background: 'rgba(0, 0, 0, 0.92)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2rem 1rem',
          }}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              setLightboxIndex(null)
            }}
            aria-label="Close preview"
            style={{
              ...arrowBtnStyle,
              position: 'absolute',
              top: '1.25rem',
              right: '1.25rem',
              width: '42px',
              height: '42px',
            }}
          >
            <CloseIcon />
          </button>

          {gallery.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                showPrev()
              }}
              aria-label="Previous photo"
              style={{
                ...arrowBtnStyle,
                position: 'absolute',
                left: '1rem',
                top: '50%',
                transform: 'translateY(-50%)',
                width: '44px',
                height: '44px',
              }}
            >
              <ChevronLeft />
            </button>
          )}

          <img
            src={gallery[lightboxIndex]}
            alt={`${event.title} photo ${lightboxIndex + 1}`}
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: '90vw',
              maxHeight: '85vh',
              objectFit: 'contain',
              display: 'block',
              borderRadius: '4px',
              margin: 0,
            }}
          />

          {gallery.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                showNext()
              }}
              aria-label="Next photo"
              style={{
                ...arrowBtnStyle,
                position: 'absolute',
                right: '1rem',
                top: '50%',
                transform: 'translateY(-50%)',
                width: '44px',
                height: '44px',
              }}
            >
              <ChevronRight />
            </button>
          )}

          <span
            style={{
              position: 'absolute',
              bottom: '1.25rem',
              left: '50%',
              transform: 'translateX(-50%)',
              color: 'rgba(255, 255, 255, 0.78)',
              fontSize: '0.9rem',
              letterSpacing: '0.05em',
            }}
          >
            {lightboxIndex + 1} / {gallery.length}
          </span>
        </div>
      )}
    </article>
  )
}