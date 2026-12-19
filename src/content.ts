import settings from '../content/site/settings.json'
import theme from '../content/site/theme.json'
import navigation from '../content/site/navigation.json'
import footer from '../content/site/footer.json'
import seo from '../content/site/seo.json'
import home from '../content/pages/home.json'
import eventsPage from '../content/pages/events.json'
import about from '../content/pages/about.json'
import booking from '../content/pages/booking.json'
import contact from '../content/pages/contact.json'
import notFound from '../content/pages/notFound.json'

export { settings, theme, navigation, footer, seo, home, eventsPage, about, booking, contact, notFound }

// Page ids used by the CMS page pickers (navigation links). Keep in step with .pages.yml.
export const pagePaths: Record<string, string> = {
  home: '/',
  events: '/events',
  gallery: '/gallery',
  about: '/about',
  booking: '/book',
  contact: '/contact',
}

export type CustomPage = {
  title: string
  slug?: string
  description?: string
  seoTitle?: string
  seoDescription?: string
  body: string
}

const customPageFiles = import.meta.glob<CustomPage>('../content/custom-pages/*.json', {
  eager: true,
  import: 'default',
})

const makeSlug = (value: string) =>
  value.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export const customPages = Object.entries(customPageFiles).map(([path, page]) => ({
  ...page,
  slug: makeSlug(page.slug?.trim() || path.split('/').pop()?.replace(/\.json$/, '') || ''),
}))

export type EventStatus = 'onSale' | 'soldOut' | 'cancelled'
export type Event = {
  slug: string
  title: string
  date: string // "yyyy-MM-ddTHH:mm", local time at the venue
  venue: string
  city: string
  status: EventStatus
  ticketUrl: string
  image: string
  description: string
  seoTitle?: string
  seoDescription?: string
  published: boolean
}

const files = import.meta.glob<Omit<Event, 'slug'>>('../content/events/*.json', { eager: true, import: 'default' })

export const events: Event[] = Object.entries(files)
  .map(([path, event]) => ({ ...event, slug: path.split('/').pop()!.replace(/\.json$/, '') }))
  .filter((event) => event.published)
  .sort((a, b) => a.date.localeCompare(b.date))

export const upcomingEvents = () => {
  const now = new Date()
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  return events.filter((event) => event.date.slice(0, 10) >= today)
}

const parseEventDate = (date: string) => {
  const [y, m, d, h = 0, min = 0] = date.split(/[-T:]/).map(Number)
  return new Date(y, m - 1, d, h, min)
}

export const formatEventDate = (date: string) =>
  parseEventDate(date).toLocaleString(undefined, { dateStyle: 'full', timeStyle: 'short' })

// Pieces for the programme-style date column: "14", "Mar", "Sunday, 8:00 PM".
export const eventDateParts = (date: string) => {
  const d = parseEventDate(date)
  return {
    day: d.getDate(),
    month: d.toLocaleString(undefined, { month: 'short' }),
    weekdayTime: d.toLocaleString(undefined, { weekday: 'long', hour: 'numeric', minute: '2-digit' }),
  }
}

// Fills {placeholders} the code knows (e.g. {year}); unknown ones are left as typed.
export const fillTokens = (text: string, tokens: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (m, k) => (k in tokens ? String(tokens[k]) : m))

export const useSeo = (page: keyof typeof seo) => {
  document.title = seo[page].title
  document.querySelector('meta[name="description"]')?.setAttribute('content', seo[page].description)
}
