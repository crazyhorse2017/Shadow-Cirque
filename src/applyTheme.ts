import { settings, theme } from './content'

/** Puts the favicon, colours and fonts from the CMS on the page. Safe to call again after they change. */
export function applyTheme() {
  if (settings.favicon) {
    const favicon = document.querySelector<HTMLLinkElement>('link[rel="icon"]') ?? document.createElement('link')
    favicon.rel = 'icon'
    favicon.href = settings.favicon
    document.head.append(favicon)
  }

  // Every colour in content/site/theme.json becomes a CSS variable: { name: "accent" } -> var(--accent).
  for (const c of theme.colors) document.documentElement.style.setProperty(`--${c.name}`, c.value)

  // Sync navbar height from theme.json to :root so page spacing always clears the fixed header.
  const navHeight = (theme as { navbar?: { height?: string } }).navbar?.height?.trim() || '76px'
  document.documentElement.style.setProperty('--nav-height', navHeight)

  // Every font in theme.json is loaded from Google Fonts and becomes var(--font-<name>), e.g. var(--font-display).
  const families = theme.fonts.filter((f) => f.family?.trim())
  for (const f of families) document.documentElement.style.setProperty(`--font-${f.name}`, `"${f.family.trim()}"`)
  if (families.length) {
    // The older css address skips a weight a font does not have; css2 would refuse every font on the page.
    const href = 'https://fonts.googleapis.com/css?display=swap&family=' + families
      .map((f) => encodeURIComponent(f.family.trim()).replace(/%20/g, '+') + ':' + (f.weights?.trim().replace(/;/g, ',') || '400,700'))
      .join('|')
    const link = document.querySelector<HTMLLinkElement>('#cms-fonts') ?? document.createElement('link')
    if (link.href !== href) {
      link.id = 'cms-fonts'
      link.rel = 'stylesheet'
      link.href = href
      document.head.append(link)
    }
  }
}
