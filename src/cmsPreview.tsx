import type { Root } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import galleryData from './data/gallery.json'
import * as content from './content'
import { applyTheme } from './applyTheme'
import { connectCmsPreview, replaceContents } from './cmsPreviewClient'
import { applyDesign, design } from './design/siteDesign'
import App from './App'

// Editor file name (public/admin/config.yml) -> the content the site reads.
const files: Record<string, object> = {
  settings: content.settings,
  theme: content.theme,
  navigation: content.navigation,
  footer: content.footer,
  seo: content.seo,
  'home-page': content.home,
  'events-page': content.eventsPage,
  'programs-page': content.programs,
  'donate-page': content.donate,
  'gallery-data': galleryData,
  'about-page': content.about,
  'booking-page': content.booking,
  'contact-page': content.contact,
  'not-found-page': content.notFound,
  design,
}

/** Updates an event or custom page in its list, or adds it when it is new. */
function upsert(list: { slug: string }[], item: { slug: string }) {
  const index = list.findIndex(({ slug }) => slug === item.slug)
  list.splice(index < 0 ? list.length : index, index < 0 ? 0 : 1, item)
}

export function startPreview(root: Root) {
  connectCmsPreview(({ collection, file, path, data }) => {
    let route = window.location.pathname
    const fileSlug = path.split('/').pop()!.replace(/\.json$/, '')

    if (file && files[file]) replaceContents(files[file], data)
    if (collection === 'events') {
      upsert(content.events, { date: '', ...data, slug: fileSlug } as unknown as content.Event)
      route = `/events/${fileSlug}`
    }
    if (collection === 'pages') {
      const slug = content.makeSlug((data.slug as string)?.trim() || fileSlug)
      upsert(content.customPages, { ...data, slug } as unknown as content.CustomPage & { slug: string })
      route = `/${slug}`
    }

    applyTheme()
    applyDesign()
    root.render(
      // The frame may not change its address, so the route lives in memory.
      <MemoryRouter key={route} initialEntries={[route]}>
        <App />
      </MemoryRouter>,
    )
  })
}
