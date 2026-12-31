import type { Target } from './slots'

export { default as design } from '../../content/site/design.json'

// Which elements on this site each part of the "Design studio" changes. Every part is listed, also the ones no page
// uses yet, so its settings work as soon as one does.
export const targets: Record<Target, string> = {
  page: 'body',
  header: '.scf-header',
  logo: '.scf-brand',
  menu: '.scf-link',
  dropdown: '.scf-nav.is-open',
  menuButton: '.scf-cta-btn',
  announcement: '#sd-bar',
  backToTop: '#sd-top',
  breadcrumb: '[aria-label="Breadcrumb"] a, [aria-label="Breadcrumb"] span',
  hero: 'section:has(> .home-hero-img), .home-hero',
  section: 'main > section, main > article',
  heading: 'h1, h2, h3, h4, h5, h6',
  h1: 'h1',
  h2: 'h2',
  h3: 'h3',
  h4: 'h4',
  h5: 'main h5',
  h6: 'main h6',
  eyebrow: '.bill-sponsors',
  lead: '.home-hero-subheading, .mission',
  text: 'body, .prose p, .prose li',
  paragraph: 'main p',
  muted: '.muted, main small',
  caption: 'main figcaption, main caption',
  quote: 'main blockquote',
  list: '.prose ul, .prose ol',
  link: '.prose p a, .prose li a, .past-event-title, .bill-what h3 a, .back-link',
  code: 'main code, main pre',
  date: '.bill-date, main time',
  button: '.button, .home-cta-primary, main button[type="submit"]',
  buttonSecondary: '.home-cta-secondary',
  card: '.bill-row, .past-event-row, .cast > li, .event-schedule',
  image: 'main img:not(.home-hero-img, .bill-sponsors img)',
  video: 'main video, main iframe',
  icon: 'main svg',
  badge: 'main .badge, main .tag',
  table: 'main table',
  tableHead: 'main th',
  form: 'main form',
  input: 'main input, main textarea, main select',
  label: 'main label',
  divider: 'main hr, .bill, .bill-row, .past-event-row',
  footer: '.site-footer',
  footerHeading: 'footer h2, footer h3, footer h4',
  footerLink: '.site-footer a',
}

/** The site's own CSS variables behind each palette colour, main font and the content width. */
export const siteVars: Record<string, string[]> = {
  background: ['--bg'],
  surface: ['--surface'],
  border: ['--border'],
  text: ['--primary-text'],
  muted: ['--muted-text'],
  accent: ['--accent', '--notfound-heading', '--notfound-glow', '--spotlight'],
  accentText: ['--accent-text'],
  fontBody: ['--font-body'],
  fontHeading: ['--font-display'],
}

/** Whether the header stays fixed to the top of the window, over the page. */
export const fixedHeader = true

/** What a palette also has to change here, for any palette and for light or dark ones. The menu sits on dark photos. */
export const paletteExtras = {
  any: '',
  light: '.scf-header{background:var(--bg)!important}',
  dark: '',
}
