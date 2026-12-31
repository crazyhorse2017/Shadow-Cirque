import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { applyTheme } from './applyTheme'
import { applyDesign } from './design/siteDesign'
import App from './App'
import './styles.css'

applyTheme()
applyDesign()

const root = createRoot(document.getElementById('root')!)
root.render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)

// Inside a frame, the editor may be showing this page as a live preview.
if (window.parent !== window) void import('./cmsPreview').then(({ startPreview }) => startPreview(root))
