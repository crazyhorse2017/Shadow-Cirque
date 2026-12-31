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

// Page ids used by the CMS page pickers (navigation links). Keep in step with public/admin/config.yml and .pages.yml.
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

export type ImageCropConfig = {
  x?: number
  y?: number
  width?: number
  height?: number
  naturalRatio?: number
  aspect?: string
  size?: 'full' | 'large' | 'medium' | 'compact'
  align?: 'left' | 'center' | 'right'
  radius?: 'none' | 'soft' | 'rounded' | 'pill'
  maxHeight?: number
  caption?: string
  alt?: string
}

export type LayoutBlockItem = {
  id: string
  visible?: boolean
}

export const resolveBlockOrder = (
  configured: Array<string | LayoutBlockItem> | undefined,
  defaultOrder: string[]
): string[] => {
  if (!Array.isArray(configured) || configured.length === 0) return defaultOrder
  const allowed = new Set(defaultOrder)
  const seen = new Set<string>()
  const visibleIds: string[] = []
  for (const entry of configured) {
    const id = typeof entry === 'string' ? entry : entry?.id
    const vis = typeof entry === 'string' ? true : entry?.visible !== false
    if (!id || !allowed.has(id) || seen.has(id)) continue
    seen.add(id)
    if (vis) visibleIds.push(id)
  }
  for (const id of defaultOrder) {
    if (!seen.has(id)) visibleIds.push(id)
  }
  return visibleIds
}

export type CustomPage = {
  title: string
  slug?: string
  image?: string
  imageCrop?: ImageCropConfig
  layoutOrder?: Array<string | LayoutBlockItem>
  description?: string
  seoTitle?: string
  seoDescription?: string
  body: string
}

const customPageFiles = import.meta.glob<CustomPage>('../content/custom-pages/*.json', {
  eager: true,
  import: 'default',
})

export const makeSlug = (value: string) =>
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
  endDate?: string
  additionalDates?: string[]
  doorsOpen?: string
  venue: string
  city: string
  mapUrl?: string
  priceRange?: string
  ageRestriction?: string
  status: EventStatus
  ticketUrl: string
  image: string
  imageCrop?: ImageCropConfig
  layoutOrder?: Array<string | LayoutBlockItem>
  gallery?: Array<string | EventGalleryItem>
  sponsorsHeading?: string
  sponsors?: Array<string | EventSponsor>
  description?: string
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

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})(?:[T\s](\d{2}):(\d{2}))?/

const parseEventDate = (raw: string): Date | null => {
  const trimmed = (raw ?? '').trim()
  if (!trimmed) return null
  const m = trimmed.match(DATE_RE)
  if (m) {
    const [, y, mo, d, h = '0', min = '0'] = m
    return new Date(Number(y), Number(mo) - 1, Number(d), Number(h), Number(min))
  }
  const parsed = new Date(trimmed)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

const hasExplicitTime = (raw: string): boolean => /[T\s]\d{2}:\d{2}/.test((raw ?? '').trim())

const dateKeyOf = (raw: string): string => {
  const d = parseEventDate(raw)
  if (!d) return ''
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** Returns all unique individual event date strings (primary + additionalDates), sorted chronologically. */
export const getEventDates = (event: Pick<Event, 'date' | 'additionalDates'>): string[] => {
  const seen = new Set<string>()
  const list: string[] = []
  for (const raw of [event.date, ...(event.additionalDates ?? [])]) {
    const trimmed = typeof raw === 'string' ? raw.trim() : ''
    if (!trimmed || !parseEventDate(trimmed) || seen.has(trimmed)) continue
    seen.add(trimmed)
    list.push(trimmed)
  }
  return list.sort((a, b) => {
    const da = parseEventDate(a)?.getTime() ?? 0
    const db = parseEventDate(b)?.getTime() ?? 0
    return da - db
  })
}

/** Returns the latest calendar day (YYYY-MM-DD) across date, endDate, and additionalDates. */
export const getEventEndDateKey = (event: Pick<Event, 'date' | 'endDate' | 'additionalDates'>): string => {
  const keys = [
    dateKeyOf(event.date),
    event.endDate ? dateKeyOf(event.endDate) : '',
    ...(event.additionalDates ?? []).map(dateKeyOf),
  ].filter(Boolean)
  if (keys.length === 0) return ''
  return keys.sort()[keys.length - 1]
}

const getEventTimestamp = (
  event: Pick<Event, 'date' | 'endDate' | 'additionalDates'>,
  edge: 'start' | 'end'
): number => {
  const timestamps = [
    event.date,
    event.endDate ?? '',
    ...(event.additionalDates ?? []),
  ]
    .map((raw) => parseEventDate(raw)?.getTime())
    .filter((t): t is number => typeof t === 'number' && !Number.isNaN(t))
  if (timestamps.length === 0) return 0
  return edge === 'start' ? Math.min(...timestamps) : Math.max(...timestamps)
}

export const isPastEvent = (eventOrDate: string | Pick<Event, 'date' | 'endDate' | 'additionalDates'>) => {
  const lastKey =
    typeof eventOrDate === 'string' ? dateKeyOf(eventOrDate) : getEventEndDateKey(eventOrDate)
  if (!lastKey) return false
  return lastKey < getTodayKey()
}

export const upcomingEvents = () => {
  return events
    .filter((event) => !isPastEvent(event))
    .sort((a, b) => {
      if (Boolean(a.featured) !== Boolean(b.featured)) {
        return a.featured ? -1 : 1
      }
      return getEventTimestamp(a, 'start') - getEventTimestamp(b, 'start')
    })
}

export const pastEvents = () => {
  return events
    .filter((event) => isPastEvent(event))
    .sort((a, b) => {
      const endDiff = getEventTimestamp(b, 'end') - getEventTimestamp(a, 'end')
      if (endDiff !== 0) return endDiff
      const startDiff = getEventTimestamp(b, 'start') - getEventTimestamp(a, 'start')
      if (startDiff !== 0) return startDiff
      return a.title.localeCompare(b.title)
    })
}

export const formatSingleDateTime = (raw: string): string => {
  const d = parseEventDate(raw)
  if (!d) return raw
  if (hasExplicitTime(raw)) {
    return d.toLocaleString(undefined, { dateStyle: 'full', timeStyle: 'short' })
  }
  return d.toLocaleDateString(undefined, { dateStyle: 'full' })
}

const formatShortDate = (d: Date, includeYear = false): string =>
  d.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    ...(includeYear ? { year: 'numeric' } : {}),
  })

const formatTimeOnly = (d: Date): string =>
  d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })

const formatDateSpan = (first: Date, last: Date, includeYear = true): string => {
  const sameYear = first.getFullYear() === last.getFullYear()
  const sameMonth = sameYear && first.getMonth() === last.getMonth()
  const sameDay = sameMonth && first.getDate() === last.getDate()

  if (sameDay) return formatShortDate(first, includeYear)
  if (sameMonth) {
    const month = first.toLocaleDateString(undefined, { month: 'short' })
    return includeYear
      ? `${month} ${first.getDate()}–${last.getDate()}, ${first.getFullYear()}`
      : `${month} ${first.getDate()}–${last.getDate()}`
  }
  if (sameYear) {
    return includeYear
      ? `${formatShortDate(first)} – ${formatShortDate(last)}, ${first.getFullYear()}`
      : `${formatShortDate(first)} – ${formatShortDate(last)}`
  }
  return `${formatShortDate(first, true)} – ${formatShortDate(last, true)}`
}

export const formatEventDate = (
  eventOrDate: string | Pick<Event, 'date' | 'endDate' | 'additionalDates'>
): string => {
  if (typeof eventOrDate === 'string') {
    return formatSingleDateTime(eventOrDate)
  }

  const dates = getEventDates(eventOrDate)
  const firstRaw = dates[0] ?? eventOrDate.date
  const first = parseEventDate(firstRaw)
  if (!first) return eventOrDate.date

  const endRaw = eventOrDate.endDate?.trim() || ''
  const endParsed = endRaw ? parseEventDate(endRaw) : null

  if (dates.length > 1) {
    const lastDate = parseEventDate(dates[dates.length - 1]) ?? first
    const span = formatDateSpan(first, lastDate, true)
    return `${dates.length} dates · ${span}`
  }

  if (endParsed && endParsed.getTime() > first.getTime()) {
    const sameDay = dateKeyOf(firstRaw) === dateKeyOf(endRaw)
    if (sameDay && hasExplicitTime(firstRaw) && hasExplicitTime(endRaw)) {
      const dayLabel = first.toLocaleDateString(undefined, { dateStyle: 'full' })
      return `${dayLabel}, ${formatTimeOnly(first)} – ${formatTimeOnly(endParsed)}`
    }
    const span = formatDateSpan(first, endParsed, true)
    if (hasExplicitTime(firstRaw) && hasExplicitTime(endRaw)) {
      return `${span} · ${formatTimeOnly(first)} – ${formatTimeOnly(endParsed)}`
    }
    if (hasExplicitTime(firstRaw)) {
      return `${span} · ${formatTimeOnly(first)}`
    }
    return span
  }

  return formatSingleDateTime(firstRaw)
}

export const formatPastEventDate = (
  event: Pick<Event, 'date' | 'endDate' | 'additionalDates'>
): string => {
  const dates = getEventDates(event)
  const firstRaw = dates[0] ?? event.date
  const first = parseEventDate(firstRaw)
  if (!first) return event.date

  const lastKey = getEventEndDateKey(event)
  const last = lastKey ? parseEventDate(lastKey) : first
  if (!last || dateKeyOf(firstRaw) === lastKey) {
    return formatShortDate(first, true)
  }
  return formatDateSpan(first, last, true)
}

// Pieces for the programme-style date column: "14", "Mar", "Sunday, 8:00 PM" (or multi-day span).
export const eventDateParts = (
  eventOrDate: string | Pick<Event, 'date' | 'endDate' | 'additionalDates'>
) => {
  const event =
    typeof eventOrDate === 'string'
      ? { date: eventOrDate, endDate: undefined, additionalDates: undefined }
      : eventOrDate

  const dates = getEventDates(event)
  const firstRaw = dates[0] ?? event.date
  const first = parseEventDate(firstRaw) ?? new Date()

  const endRaw = event.endDate?.trim() || ''
  const endParsed = endRaw ? parseEventDate(endRaw) : null

  const lastRaw =
    dates.length > 1
      ? dates[dates.length - 1]
      : endParsed && endParsed.getTime() > first.getTime()
        ? endRaw
        : firstRaw
  const last = parseEventDate(lastRaw) ?? first

  const sameMonth = first.getFullYear() === last.getFullYear() && first.getMonth() === last.getMonth()
  const sameDay = sameMonth && first.getDate() === last.getDate()

  let day: string
  let month: string
  let isRange = false

  if (sameDay) {
    day = String(first.getDate())
    month = first.toLocaleString(undefined, { month: 'short' })
  } else if (sameMonth) {
    day = `${first.getDate()}–${last.getDate()}`
    month = first.toLocaleString(undefined, { month: 'short' })
    isRange = true
  } else {
    day = `${first.getDate()}–${last.getDate()}`
    month = `${first.toLocaleString(undefined, { month: 'short' })}–${last.toLocaleString(undefined, { month: 'short' })}`
    isRange = true
  }

  let weekdayTime: string
  if (dates.length > 1) {
    const times = new Set(
      dates.map((raw) => {
        const dt = parseEventDate(raw)
        return dt && hasExplicitTime(raw) ? formatTimeOnly(dt) : ''
      }).filter(Boolean)
    )
    const span = formatDateSpan(first, last, false)
    if (times.size === 1) {
      weekdayTime = `${dates.length} dates · ${span} · ${Array.from(times)[0]}`
    } else {
      weekdayTime = `${dates.length} dates · ${span}`
    }
  } else if (endParsed && endParsed.getTime() > first.getTime()) {
    if (sameDay && hasExplicitTime(firstRaw) && hasExplicitTime(endRaw)) {
      const weekday = first.toLocaleString(undefined, { weekday: 'long' })
      weekdayTime = `${weekday}, ${formatTimeOnly(first)} – ${formatTimeOnly(endParsed)}`
    } else {
      const span = formatDateSpan(first, endParsed, false)
      weekdayTime = hasExplicitTime(firstRaw) ? `${span} · ${formatTimeOnly(first)}` : span
    }
  } else if (hasExplicitTime(firstRaw)) {
    weekdayTime = first.toLocaleString(undefined, {
      weekday: 'long',
      hour: 'numeric',
      minute: '2-digit',
    })
  } else {
    weekdayTime = first.toLocaleString(undefined, { weekday: 'long' })
  }

  return { day, month, weekdayTime, isRange }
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