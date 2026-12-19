import { Route, Routes, useLocation } from 'react-router-dom'
import { footer, fillTokens, settings } from './content'
import Navbar from './components/Navbar'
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

export default function App() {
  const { pathname } = useLocation()
  const isGallery = pathname === '/gallery'

  return (
    <>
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
        <footer className="site-footer">
          <Markdown>{footer.text}</Markdown>
          <ul className="socials">
            {footer.socials.map((s) => (
              <li key={s.url + s.label}>
                <a href={s.url} rel="noopener">{s.label}</a>
              </li>
            ))}
          </ul>
          <p className="muted">
            {fillTokens(footer.copyright, {
              year: new Date().getFullYear(),
              siteName: settings.siteName,
            })}
          </p>
        </footer>
      )}
    </>
  )
}
