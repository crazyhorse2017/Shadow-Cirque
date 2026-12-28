import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { settings, theme } from './content'
import App from './App'
import './styles.css'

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
const families = theme.fonts.filter((f) => f.family.trim())
for (const f of families) document.documentElement.style.setProperty(`--font-${f.name}`, `"${f.family.trim()}"`)
if (families.length) {
  const link = document.createElement('link')
  link.rel = 'stylesheet'
  link.href = 'https://fonts.googleapis.com/css2?' + families
    .map((f) => 'family=' + encodeURIComponent(f.family.trim()).replace(/%20/g, '+') + (f.weights.trim() ? ':wght@' + f.weights.trim() : ''))
    .join('&') + '&display=swap'
  document.head.append(link)
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
