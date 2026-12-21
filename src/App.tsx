import { useState } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { footer, fillTokens, settings, theme } from './content'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Events from './pages/Events'
import EventDetails from './pages/EventDetails'
import About from './pages/About'
import Programs from './pages/Programs'
import Donate from './pages/Donate'
import Booking from './pages/Booking'
import Contact from './pages/Contact'
import NotFound from './pages/NotFound'
import Gallery from './pages/Gallery'
import Markdown from './Markdown'
import CustomPage from './pages/CustomPage'

type AnnouncementConfig = {
  enabled?: boolean
  text?: string
  linkLabel?: string
  linkUrl?: string
  dismissible?: boolean
}

type FooterSocial = {
  label?: string
  url: string
  tooltip?: string
}

type LegalLink = {
  label: string
  url: string
}

type FooterConfig = {
  text?: string
  iconSize?: 'sm' | 'md' | 'lg'
  iconStyle?: 'minimal' | 'bordered-circle' | 'gold-tint'
  socials: FooterSocial[]
  legalLinks?: LegalLink[]
  copyright: string
}

function isEmail(url: string) {
  const trimmed = url.trim().toLowerCase()
  return (
    trimmed.startsWith('mailto:') ||
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)
  )
}

function normalizeHref(url: string) {
  const trimmed = url.trim()
  if (!trimmed) return '#'
  const lower = trimmed.toLowerCase()

  if (isEmail(lower)) {
    return lower.startsWith('mailto:') ? trimmed : `mailto:${trimmed}`
  }

  if (/^(https?:\/\/|tel:|\/|#)/i.test(trimmed)) {
    return trimmed
  }

  return `https://${trimmed}`
}

function ExternalLinkIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={14}
      height={14}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <path d="M 3 3 L 3 21 L 21 21 L 21 12 L 19 12 L 19 19 L 5 19 L 5 5 L 12 5 L 12 3 L 3 3 z M 14 3 L 14 5 L 17.585938 5 L 8.2929688 14.292969 L 9.7070312 15.707031 L 19 6.4140625 L 19 10 L 21 10 L 21 3 L 14 3 z" />
    </svg>
  )
}

function getSocialIcon(url: string, size: number) {
  const lower = url.trim().toLowerCase()
  const iconProps = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'currentColor',
    'aria-hidden': true as const,
  }

  if (isEmail(lower)) {
    return (
      <svg {...iconProps} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="4" width="20" height="16" rx="2" />
        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
      </svg>
    )
  }

  if (lower.includes('instagram.com')) {
    return (
      <svg {...iconProps}>
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" />
      </svg>
    )
  }

  if (lower.includes('facebook.com') || lower.includes('fb.com')) {
    return (
      <svg {...iconProps}>
        <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.41c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.971h-1.514c-1.491 0-1.956.93-1.956 1.886v2.267h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z" />
      </svg>
    )
  }

  if (lower.includes('tiktok.com')) {
    return (
      <svg {...iconProps}>
        <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
      </svg>
    )
  }

  if (lower.includes('youtube.com') || lower.includes('youtu.be')) {
    return (
      <svg {...iconProps}>
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
      </svg>
    )
  }

  if (lower.includes('x.com') || lower.includes('twitter.com')) {
    return (
      <svg {...iconProps}>
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    )
  }

  if (lower.includes('linkedin.com')) {
    return (
      <svg {...iconProps}>
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
      </svg>
    )
  }

  if (lower.includes('threads.net')) {
    return (
      <svg {...iconProps}>
        <path d="M12.186 24h-.007c-3.581-.024-6.334-1.205-8.184-3.509C2.35 18.44 1.5 15.586 1.472 12.01v-.017c.03-3.579.879-6.43 2.525-8.482C5.845 1.205 8.6.024 12.18 0h.014c2.746.02 5.043.725 6.826 2.098 1.677 1.29 2.858 3.13 3.509 5.467l-2.04.569c-1.104-3.96-3.898-5.984-8.304-6.015-2.91.022-5.11.936-6.54 2.717C4.307 6.504 3.616 8.914 3.589 12c.027 3.086.718 5.496 2.057 7.164 1.43 1.783 3.631 2.698 6.54 2.717 2.623-.02 4.358-.631 5.8-2.045 1.647-1.613 1.618-3.593 1.09-4.798-.31-.71-.873-1.3-1.634-1.75-.192 1.352-.622 2.446-1.284 3.272-.886 1.102-2.14 1.704-3.73 1.79-1.202.065-2.361-.218-3.259-.801-1.063-.689-1.685-1.74-1.752-2.964-.065-1.19.408-2.285 1.33-3.082.88-.76 2.119-1.207 3.583-1.291a13.853 13.853 0 0 1 3.02.142c-.126-.742-.375-1.332-.75-1.757-.513-.586-1.308-.883-2.359-.89h-.029c-.844 0-1.992.232-2.721 1.32L7.734 7.847c.98-1.454 2.568-2.256 4.478-2.256h.044c3.194.02 5.097 1.975 5.287 5.388.108.046.216.094.321.142 1.49.7 2.58 1.761 3.154 3.07.797 1.82.871 4.79-1.548 7.158-1.85 1.81-4.094 2.628-7.277 2.65Zm1.003-11.69c-.242 0-.487.007-.739.021-1.836.103-2.98.946-2.916 2.143.067 1.256 1.452 1.839 2.784 1.767 1.224-.065 2.818-.543 3.086-3.71a10.5 10.5 0 0 0-2.215-.221z" />
      </svg>
    )
  }

  if (lower.includes('spotify.com')) {
    return (
      <svg {...iconProps}>
        <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
      </svg>
    )
  }

  if (lower.includes('vimeo.com')) {
    return (
      <svg {...iconProps}>
        <path d="M23.977 6.416c-.105 2.338-1.739 5.543-4.894 9.609-3.268 4.247-6.026 6.37-8.29 6.37-1.409 0-2.578-1.294-3.553-3.881L5.322 11.4C4.603 8.816 3.834 7.522 3.01 7.522c-.179 0-.806.378-1.881 1.132L0 7.197c1.185-1.044 2.351-2.084 3.501-3.128C5.08 2.701 6.266 1.984 7.055 1.91c1.867-.18 3.016 1.1 3.447 3.838.465 2.953.789 4.789.971 5.507.539 2.45 1.131 3.674 1.776 3.674.502 0 1.256-.796 2.265-2.385 1.004-1.589 1.54-2.797 1.612-3.628.144-1.371-.395-2.061-1.614-2.061-.574 0-1.167.121-1.777.391 1.186-3.868 3.434-5.757 6.762-5.637 2.473.06 3.628 1.664 3.493 4.797l-.013.01z" />
      </svg>
    )
  }

  return (
    <svg {...iconProps} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
      <path d="M2 12h20" />
    </svg>
  )
}

function getPlatformName(url: string) {
  const lower = url.trim().toLowerCase()
  if (isEmail(lower)) return 'Email'
  if (lower.includes('instagram.com')) return 'Instagram'
  if (lower.includes('facebook.com') || lower.includes('fb.com')) return 'Facebook'
  if (lower.includes('tiktok.com')) return 'TikTok'
  if (lower.includes('youtube.com') || lower.includes('youtu.be')) return 'YouTube'
  if (lower.includes('x.com') || lower.includes('twitter.com')) return 'X (Twitter)'
  if (lower.includes('linkedin.com')) return 'LinkedIn'
  if (lower.includes('threads.net')) return 'Threads'
  if (lower.includes('spotify.com')) return 'Spotify'
  if (lower.includes('vimeo.com')) return 'Vimeo'
  try {
    const withProtocol = /^https?:\/\//i.test(lower) ? lower : `https://${lower}`
    const host = new URL(withProtocol).hostname.replace(/^www\./, '')
    const name = host.split('.')[0]
    return name.charAt(0).toUpperCase() + name.slice(1)
  } catch {
    return 'Website'
  }
}

export default function App() {
  const { pathname } = useLocation()
  const isGallery = pathname === '/gallery'
  const [bannerDismissed, setBannerDismissed] = useState(false)

  const announcement = (settings as { announcement?: AnnouncementConfig }).announcement
  const showAnnouncement = Boolean(announcement?.enabled && announcement?.text?.trim() && !bannerDismissed)

  const footerCfg = footer as FooterConfig
  const iconPx = footerCfg.iconSize === 'sm' ? 16 : footerCfg.iconSize === 'lg' ? 24 : 20
  const legalLinks = (footerCfg.legalLinks ?? []).filter((l) => l.label?.trim() && l.url?.trim())

  const animations = (theme as { animations?: { vignetteIntensity?: number } }).animations
  const vignette = Math.max(0, Math.min(100, animations?.vignetteIntensity ?? 0))

  const getIconWrapperStyle = (hasLabel: boolean) => {
    if (hasLabel || !footerCfg.iconStyle || footerCfg.iconStyle === 'minimal') {
      return undefined
    }
    if (footerCfg.iconStyle === 'bordered-circle') {
      return {
        padding: '0.45rem',
        border: '1px solid var(--border)',
        borderRadius: '999px',
      } as const
    }
    return {
      color: 'var(--accent)',
    } as const
  }

  return (
    <>
      {vignette > 0 && (
        <div
          aria-hidden="true"
          style={{
            position: 'fixed',
            inset: 0,
            pointerEvents: 'none',
            zIndex: 9990,
            background: `radial-gradient(ellipse at center, transparent 52%, rgba(0, 0, 0, ${(vignette / 100) * 0.75}) 100%)`,
          }}
        />
      )}

      {showAnnouncement && announcement && (
        <div
          role="region"
          aria-label="Announcement"
          style={{
            background: 'var(--accent)',
            color: 'var(--accent-text)',
            padding: '0.5rem 1.25rem',
            fontSize: '0.9rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.75rem',
            position: 'relative',
            zIndex: 1001,
          }}
        >
          <span>{announcement.text}</span>
          {announcement.linkLabel?.trim() && announcement.linkUrl?.trim() && (
            <a
              href={normalizeHref(announcement.linkUrl)}
              style={{
                color: 'inherit',
                fontWeight: 600,
                textDecoration: 'underline',
                textUnderlineOffset: '3px',
              }}
            >
              {announcement.linkLabel}
            </a>
          )}
          {announcement.dismissible !== false && (
            <button
              type="button"
              onClick={() => setBannerDismissed(true)}
              aria-label="Dismiss announcement"
              style={{
                position: 'absolute',
                right: '0.75rem',
                background: 'none',
                border: 'none',
                color: 'inherit',
                cursor: 'pointer',
                fontSize: '1.1rem',
                lineHeight: 1,
                padding: '0.2rem',
              }}
            >
              ×
            </button>
          )}
        </div>
      )}

      <Navbar />
      <main className={isGallery ? 'gallery-main' : undefined}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/events" element={<Events />} />
          <Route path="/events/:slug" element={<EventDetails />} />
          <Route path="/about" element={<About />} />
          <Route path="/book" element={<Booking />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/:slug" element={<CustomPage />} />
          <Route path="*" element={<NotFound />} />
          <Route path="/programs" element={<Programs />} />
          <Route path="/donate" element={<Donate />} />
        </Routes>
      </main>
      {!isGallery && (
        <footer
          className="site-footer"
          style={{
            padding: '1.15rem 2rem',
            marginTop: '3rem',
          }}
        >
          <div
            style={{
              maxWidth: '1280px',
              margin: '0 auto',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.75rem 2rem',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.4rem 1.25rem' }}>
                <p className="muted" style={{ margin: 0, textAlign: 'left' }}>
                  {fillTokens(footerCfg.copyright, {
                    year: new Date().getFullYear(),
                    siteName: settings.siteName,
                  })}
                </p>
                {(() => {
                  const np = (settings as { nonprofit?: { statusText?: string; ein?: string } }).nonprofit
                  const line = [np?.statusText?.trim(), np?.ein?.trim() ? `EIN: ${np.ein.trim()}` : '']
                  .filter(Boolean)
                  .join(' · ')
                  return line ? (
                  <p className="muted" style={{ margin: 0, fontSize: '0.85rem', textAlign: 'left' }}>
                    {line}
                    </p>
                    ) : null
                    })()}
                {legalLinks.length > 0 && (
                  <nav aria-label="Legal" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.9rem' }}>
                    {legalLinks.map((link) => (
                      <a
                        key={`${link.label}-${link.url}`}
                        href={normalizeHref(link.url)}
                        className="muted"
                        style={{ fontSize: '0.85rem', textDecoration: 'underline', textUnderlineOffset: '3px' }}
                      >
                        {link.label}
                      </a>
                    ))}
                  </nav>
                )}
              </div>
              {footerCfg.text?.trim() && <Markdown>{footerCfg.text}</Markdown>}
            </div>

            {footerCfg.socials.length > 0 && (
              <ul
                className="socials"
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  listStyle: 'none',
                  margin: 0,
                  padding: 0,
                  gap: '0.5rem 1.5rem',
                }}
              >
                {footerCfg.socials.map((s) => {
                  const hasLabel = Boolean(s.label?.trim())
                  const tooltip = s.tooltip?.trim() || (hasLabel ? s.label : getPlatformName(s.url))
                  return (
                    <li key={s.url + (s.label ?? '')} style={{ margin: 0 }}>
                      <a
                        href={normalizeHref(s.url)}
                        rel="noopener noreferrer"
                        target={isEmail(s.url) ? undefined : '_blank'}
                        aria-label={tooltip}
                        title={tooltip}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                          paddingRight: hasLabel ? '0.25rem' : 0,
                          whiteSpace: 'nowrap',
                          textDecoration: 'none',
                          ...getIconWrapperStyle(hasLabel),
                        }}
                      >
                        {hasLabel ? (
                          <>
                            <span>{s.label}</span>
                            <ExternalLinkIcon />
                          </>
                        ) : (
                          getSocialIcon(s.url, iconPx)
                        )}
                      </a>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </footer>
      )}
    </>
  )
}