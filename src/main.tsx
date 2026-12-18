import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { theme } from './content'
import App from './App'
import './styles.css'

// Every colour in content/site/theme.json becomes a CSS variable: { name: "accent" } -> var(--accent).
for (const c of theme.colors) document.documentElement.style.setProperty(`--${c.name}`, c.value)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
