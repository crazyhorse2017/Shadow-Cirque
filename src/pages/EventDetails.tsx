import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  events,
  eventsPage,
  formatEventDate,
  formatSingleDateTime,
  getEventDates,
  isPastEvent,
  normalizeGallery,
  normalizeSponsors,
  normalizeSponsorUrl,
  resolveBlockOrder,
  settings,
  theme,
} from '../content'
import { CroppedImage } from '../components/CroppedImage'
import Markdown from '../Markdown'
import NotFound from './NotFound'

const DEFAULT_EVENT_BLOCK_ORDER = [
  'image',
  'header',
  'schedule',
  'details',
  'description',
  'gallery',
  'tickets',
  'sponsors',
  'back',
]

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
  const [backHovered, setBackHovered] = useState(false)

  const gallery = normalizeGallery(event?.gallery)
  const sponsors = normalizeSponsors(event?.sponsors)
  const sponsorsHeading =
    event?.sponsorsHeading?.trim() ||
    (eventsPage as { sponsorsHeading?: string }).sponsorsHeading?.trim() ||
    'Event Sponsors'

  const miniGalleryCfg = (
    eventsPage as {
      miniGallery?: { showArrows?: boolean; showCounter?: boolean; thumbHeight?: number }
    }
  ).miniGallery
  const showArrows = miniGalleryCfg?.showArrows ?? true
  const showCounter = miniGalleryCfg?.showCounter ?? true
  const thumbHeight = miniGalleryCfg?.thumbHeight ?? 140

  const tooltipLabels = (
    theme as {
      tooltips?: {
        labels?: {
          backToEvents?: string
          galleryPrev?: string
          galleryNext?: string
          galleryClose?: string
          externalLink?: string
        }
      }
    }
  ).tooltips?.labels

  useEffect(() => {
    if (!event) return
    document.title = event.seoTitle?.trim() || `${event.title} — ${settings.siteName}`
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute('content', event.seoDescription?.trim() || event.description || '')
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

  const past = isPastEvent(event)
  const allDates = getEventDates(event)
  const activeItem = lightboxIndex !== null ? gallery[lightboxIndex] : null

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

  const hasMetaBadges =
    !past && Boolean(event.doorsOpen?.trim() || event.priceRange?.trim() || event.ageRestriction?.trim() || event.mapUrl?.trim())

  const blockOrder = resolveBlockOrder(event.layoutOrder, DEFAULT_EVENT_BLOCK_ORDER)

  const blocks: Record<string, ReactNode> = {
    image: event.image ? (
      <CroppedImage src={event.image} crop={event.imageCrop} defaultAlt={event.title} className="wide" />
    ) : null,

    header: (
      <>
        <h1>{event.title}</h1>
        <p className="muted" style={{ marginBottom: hasMetaBadges || allDates.length > 1 ? '0.6rem' : undefined }}>
          {formatEventDate(event)} · {event.venue}, {event.city}
        </p>
      </>
    ),

    schedule:
      allDates.length > 1 ? (
        <section className="event-schedule" aria-label="Event dates and showtimes">
          <h2 className="event-schedule-heading">Dates &amp; Showtimes</h2>
          <ul className="event-schedule-list">
            {allDates.map((rawDate, idx) => (
              <li key={`${rawDate}-${idx}`}>
                <time dateTime={rawDate}>{formatSingleDateTime(rawDate)}</time>
              </li>
            ))}
          </ul>
        </section>
      ) : null,

    details: hasMetaBadges ? (
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: '0.5rem 1.25rem',
          marginBottom: '1.5rem',
          fontSize: '0.92rem',
        }}
      >
        {event.doorsOpen?.trim() && (
          <span className="muted">Doors: {event.doorsOpen}</span>
        )}
        {event.priceRange?.trim() && (
          <span className="muted">Tickets: {event.priceRange}</span>
        )}
        {event.ageRestriction?.trim() && (
          <span className="muted">{event.ageRestriction}</span>
        )}
        {event.mapUrl?.trim() && (
          <a
            href={event.mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            title="Open directions in Google Maps"
            style={{ color: 'var(--accent)', textDecoration: 'underline', textUnderlineOffset: '3px' }}
          >
            Directions ↗
          </a>
        )}
      </div>
    ) : null,

    description: <Markdown>{event.description}</Markdown>,

    gallery:
      gallery.length > 0 ? (
        <section style={{ marginTop: '2.25rem' }} aria-label="Event photos">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            {showArrows && (
              <button
                type="button"
                onClick={() => scrollStrip(-1)}
                aria-label="Scroll photos left"
                title={tooltipLabels?.galleryPrev || 'Previous photo'}
                style={arrowBtnStyle}
              >
                <ChevronLeft />
              </button>
            )}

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
              {gallery.map((item, index) => (
                <button
                  key={`${item.src}-${index}`}
                  type="button"
                  onClick={() => setLightboxIndex(index)}
                  aria-label={`Open photo ${index + 1} of ${gallery.length}`}
                  title={item.caption || item.alt || `Photo ${index + 1}`}
                  style={{
                    flex: '0 0 auto',
                    width: `${Math.round(thumbHeight * 1.5)}px`,
                    height: `${thumbHeight}px`,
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
                    src={item.src}
                    alt={item.alt || `${event.title} photo ${index + 1}`}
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

            {showArrows && (
              <button
                type="button"
                onClick={() => scrollStrip(1)}
                aria-label="Scroll photos right"
                title={tooltipLabels?.galleryNext || 'Next photo'}
                style={arrowBtnStyle}
              >
                <ChevronRight />
              </button>
            )}
          </div>
        </section>
      ) : null,

    tickets: !past ? (
      <div style={{ marginTop: '2rem' }}>
        {event.status !== 'onSale' ? (
          <span className="stamp">{eventsPage.statusLabels[event.status]}</span>
        ) : event.ticketUrl ? (
          <a className="button" href={event.ticketUrl}>
            {eventsPage.bookLabel}
          </a>
        ) : null}
      </div>
    ) : null,

    sponsors:
      sponsors.length > 0 ? (
        <section className="event-sponsors" aria-label={sponsorsHeading}>
          <h2 className="event-sponsors-heading">{sponsorsHeading}</h2>
          <ul className="event-sponsors-list">
            {sponsors.map((sponsor, index) => {
              const href = normalizeSponsorUrl(sponsor.url)
              const displayName = sponsor.name?.trim() || ''
              const altText = displayName || `Event sponsor ${index + 1}`
              const rowContent = (
                <>
                  {displayName && (
                    <span className="event-sponsor-name">{displayName}</span>
                  )}
                  {displayName && sponsor.logo && (
                    <span className="event-sponsor-leader" aria-hidden="true" />
                  )}
                  {sponsor.logo && (
                    <span className="event-sponsor-logo-wrap">
                      <img
                        src={sponsor.logo}
                        alt={altText}
                        loading="lazy"
                        className="event-sponsor-logo"
                      />
                    </span>
                  )}
                </>
              )

              return (
                <li key={`${displayName}-${sponsor.logo || ''}-${index}`}>
                  {href ? (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="event-sponsor-row event-sponsor-link"
                      aria-label={altText}
                      title={displayName || tooltipLabels?.externalLink || 'Visit sponsor website'}
                    >
                      {rowContent}
                    </a>
                  ) : (
                    <div className="event-sponsor-row" title={displayName || undefined}>
                      {rowContent}
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        </section>
      ) : null,

    back: (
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
          onMouseEnter={() => setBackHovered(true)}
          onMouseLeave={() => setBackHovered(false)}
          onFocus={() => setBackHovered(true)}
          onBlur={() => setBackHovered(false)}
          title={tooltipLabels?.backToEvents || 'Return to all performances'}
          style={{
            background: 'none',
            border: 'none',
            padding: '0.2rem 0',
            color: backHovered ? 'var(--primary-text)' : 'var(--accent)',
            font: 'inherit',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.45rem',
            position: 'relative',
            transition: 'color 0.2s ease',
          }}
        >
          <span
            aria-hidden="true"
            style={{
              display: 'inline-block',
              transform: backHovered ? 'translateX(-4px)' : 'translateX(0)',
              transition: 'transform 0.2s ease',
            }}
          >
            ←
          </span>
          <span
            style={{
              position: 'relative',
              display: 'inline-block',
            }}
          >
            {eventsPage.backLabel}
            <span
              aria-hidden="true"
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                bottom: '-2px',
                height: '1px',
                background: 'currentColor',
                transform: backHovered ? 'scaleX(1)' : 'scaleX(0)',
                transformOrigin: 'left center',
                transition: 'transform 0.22s ease',
              }}
            />
          </span>
        </button>
      </div>
    ),
  }

  return (
    <article className="prose">
      {blockOrder.map((blockId) => (
        <Fragment key={blockId}>{blocks[blockId]}</Fragment>
      ))}

      {activeItem && lightboxIndex !== null && (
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
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.75rem',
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
            title={tooltipLabels?.galleryClose || 'Close preview (Esc)'}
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
              title={tooltipLabels?.galleryPrev || 'Previous photo'}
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
            src={activeItem.src}
            alt={activeItem.alt || `${event.title} photo ${lightboxIndex + 1}`}
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: '90vw',
              maxHeight: activeItem.caption ? '78vh' : '85vh',
              objectFit: 'contain',
              display: 'block',
              borderRadius: '4px',
              margin: 0,
            }}
          />

          {activeItem.caption?.trim() && (
            <p
              onClick={(e) => e.stopPropagation()}
              style={{
                margin: 0,
                maxWidth: '70ch',
                textAlign: 'center',
                color: 'rgba(255, 255, 255, 0.85)',
                fontSize: '0.95rem',
              }}
            >
              {activeItem.caption}
            </p>
          )}

          {gallery.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                showNext()
              }}
              aria-label="Next photo"
              title={tooltipLabels?.galleryNext || 'Next photo'}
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

          {showCounter && (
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
          )}
        </div>
      )}
    </article>
  )
}