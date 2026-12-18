import { useEffect, useRef } from 'react'
import { contact, useSeo } from '../content'
import Markdown from '../Markdown'

declare global {
  interface Window { Tally?: { loadEmbeds: () => void } }
}

const TALLY_SCRIPT = 'https://tally.so/widgets/embed.js'

export default function Contact() {
  useSeo('contact')
  const frame = useRef<HTMLIFrameElement>(null)
  const formId = contact.tallyFormId.trim()
  // Embed options: left-aligned, Tally's own title hidden (the page heading does that job),
  // transparent so it sits on our background, and resized to fit its questions.
  const src = `https://tally.so/embed/${encodeURIComponent(formId)}?alignLeft=1&hideTitle=1&transparentBackground=1&dynamicHeight=1`

  // Tally's embed script fills in data-tally-src and keeps the height in step. In this single-page app the
  // script may already be loaded from an earlier visit, so ask it to pick up the new frame.
  useEffect(() => {
    if (!formId) return
    if (window.Tally) return window.Tally.loadEmbeds()
    if (document.querySelector(`script[src="${TALLY_SCRIPT}"]`)) return
    const script = document.createElement('script')
    script.src = TALLY_SCRIPT
    script.onload = () => window.Tally?.loadEmbeds()
    script.onerror = () => { if (frame.current && !frame.current.src) frame.current.src = src }
    document.body.append(script)
  }, [formId, src])

  return (
    <section className="prose">
      <h1>{contact.heading}</h1>
      <Markdown>{contact.body}</Markdown>
      {formId && (
        <iframe ref={frame} className="tally-form" data-tally-src={src} loading="lazy" width="100%" height={276} title={contact.formTitle} />
      )}
    </section>
  )
}
