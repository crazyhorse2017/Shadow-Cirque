import { useState } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { footer, fillTokens, settings } from './content'
import Navbar from './components/Navbar'
import CurtainReveal from './components/CurtainReveal'
import Home from './pages/Home'
import Events from './pages/Events'
import EventDetails from './pages/EventDetails'
import About from './pages/About'
import Booking from './pages/Booking'
import Contact from './pages/Contact'
import NotFound from './pages/NotFound'
import Gallery from './pages/Gallery'
import Markdown from './Markdown'
import CustomPage from './pages/CustomPage'

const CURTAIN_STORAGE_KEY = 'scf_curtain_opened'

export default function App() {
  const { pathname } = useLocation()
  const isGallery = pathname === '/gallery'

  // Only show the curtain once per browser session, and only when initially landing on "/"
  const [showCurtain, setShowCurtain] = useState(() => {
    if (typeof window === 'undefined') return false
    if (pathname !== '/') return false
    return window.sessionStorage.getItem(CURTAIN_STORAGE_KEY) !== '1'
  })

  const handleCurtainComplete = () => {
    try {
      window.sessionStorage.setItem(CURTAIN_STORAGE_KEY, '1')
    } catch {
      // ignore storage errors
    }
    setShowCurtain(false)
  }

  return (
    <>
      {showCurtain && <CurtainReveal onComplete={handleCurtainComplete} />}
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
              <p className="muted" style={{ margin: 0, textAlign: 'left' }}>
                {fillTokens(footer.copyright, {
                  year: new Date().getFullYear(),
                  siteName: settings.siteName,
                })}
              </p>
              {footer.text?.trim() && <Markdown>{footer.text}</Markdown>}
            </div>

            {footer.socials.length > 0 && (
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
                {footer.socials.map((s) => (
                  <li key={s.url + s.label} style={{ margin: 0 }}>
                    <a
                      href={s.url}
                      rel="noopener"
                      style={{ whiteSpace: 'nowrap', textDecoration: 'none' }}
                    >
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </footer>
      )}
    </>
  )
}
