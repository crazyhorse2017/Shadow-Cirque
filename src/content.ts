import settings from '../content/site/settings.json'
import theme from '../content/site/theme.json'
import navigation from '../content/site/navigation.json'
import footer from '../content/site/footer.json'
import seo from '../content/site/seo.json'
import home from '../content/pages/home.json'
import eventsPage from '../content/pages/events.json'
import about from '../content/pages/about.json'
import programs from '../content/pages/programs.json'
import donate from '../content/pages/donate.json'
import booking from '../content/pages/booking.json'
import contact from '../content/pages/contact.json'
import notFound from '../content/pages/notFound.json'

export {
  settings,
  theme,
  navigation,
  footer,
  seo,
  home,
  eventsPage,
  about,
  programs,
  donate,
  booking,
  contact,
  notFound,
}

// Page ids used by the CMS page pickers (navigation links). Keep in step with .pages.yml.
export const pagePaths: Record<string, string> = {
  home: '/',
  events: '/events',
  programs: '/programs',
  donate: '/donate',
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

export type EventGalleryItem = {
  src: string
  alt?: string
  caption?: string
}

export type EventSponsor = {
  name?: string
  logo?: string
  url?: string
}

export type Event = {
  slug: string
  title: string
  featured?: boolean
  date: string
  doorsOpen?: string
  venue: string
  city: string
  mapUrl?: string
  priceRange?: string
  ageRestriction?: string
  status: EventStatus
  ticketUrl: string
  image: string
  gallery?: Array<string | EventGalleryItem>
  sponsorsHeading?: string
  sponsors?: Array<string | EventSponsor>
  description: string
  seoTitle?: string
  seoDescription?: string
  published: boolean
}

export const normalizeGallery = (items?: Array<string | EventGalleryItem>): EventGalleryItem[] => {
  if (!items) return []
  return items
    .map((item) => (typeof item === 'string' ? { src: item } : item))
    .filter((item) => Boolean(item?.src?.trim()))
}

export const normalizeSponsors = (items?: Array<string | EventSponsor>): EventSponsor[] => {
  if (!items) return []
  return items
    .map((item) =>
      typeof item === 'string'
        ? { logo: item.trim() }
        : {
            name: item?.name?.trim() || '',
            logo: item?.logo?.trim() || '',
            url: item?.url?.trim() || '',
          }
    )
    .filter((item) => Boolean(item.logo || item.name))
}

export const normalizeSponsorUrl = (url?: string): string | undefined => {
  const trimmed = url?.trim()
  if (!trimmed) return undefined
  if (/^(https?:\/\/|mailto:|\/)/i.test(trimmed)) return trimmed
  return `https://${trimmed}`
}

export const formatSponsorNames = (sponsors: EventSponsor[], maxChars = 30): string => {
  const names = sponsors.map((s) => s.name?.trim()).filter((n): n is string => Boolean(n))
  if (names.length === 0) return ''
  const full = names.join(', ')
  if (full.length <= maxChars) return full

  const budget = Math.max(1, maxChars - 3)
  let cut = full.slice(0, budget)
  const lastSep = Math.max(cut.lastIndexOf(','), cut.lastIndexOf(' '))
  if (lastSep >= Math.floor(budget * 0.5)) {
    cut = cut.slice(0, lastSep)
  }
  cut = cut.replace(/[,\s]+$/, '')
  return `${cut}...`
}

const files = import.meta.glob<Omit<Event, 'slug'>>('../content/events/*.json', { eager: true, import: 'default' })

export const events: Event[] = Object.entries(files)
  .map(([path, event]) => ({ ...event, slug: path.split('/').pop()!.replace(/\.json$/, '') }))
  .filter((event) => event.published)
  .sort((a, b) => a.date.localeCompare(b.date))

const getTodayKey = () => {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

export const isPastEvent = (date: string) => date.slice(0, 10) < getTodayKey()

export const upcomingEvents = () => {
  const today = getTodayKey()
  return events
    .filter((event) => event.date.slice(0, 10) >= today)
    .sort((a, b) => {
      if (Boolean(a.featured) !== Boolean(b.featured)) {
        return a.featured ? -1 : 1
      }
      return a.date.localeCompare(b.date)
    })
}

export const pastEvents = () => {
  const today = getTodayKey()
  return events
    .filter((event) => event.date.slice(0, 10) < today)
    .reverse()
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

  const ogImage = (settings as { ogImage?: string }).ogImage
  if (ogImage) {
    let meta = document.querySelector('meta[property="og:image"]')
    if (!meta) {
      meta = document.createElement('meta')
      meta.setAttribute('property', 'og:image')
      document.head.appendChild(meta)
    }
    meta.setAttribute('content', ogImage)
  }
}