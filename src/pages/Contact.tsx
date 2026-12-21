import { useEffect, useRef, useState, type FormEvent } from 'react'
import { contact, useSeo } from '../content'
import Markdown from '../Markdown'

declare global {
  interface Window { Tally?: { loadEmbeds: () => void } }
}

const TALLY_SCRIPT = 'https://tally.so/widgets/embed.js'

type ContactField = {
  id: string
  label: string
  type: 'text' | 'email' | 'tel' | 'textarea' | 'select'
  placeholder?: string
  required?: boolean
}

type ContactConfig = {
  heading: string
  body: string
  formMode?: 'tally' | 'native'
  tallyFormId: string
  formTitle: string
  submitLabel?: string
  successMessage?: string
  fields?: ContactField[]
}

export default function Contact() {
  useSeo('contact')
  const cfg = contact as ContactConfig
  const frame = useRef<HTMLIFrameElement>(null)
  const formId = (cfg.tallyFormId ?? '').trim()
  const isNative = cfg.formMode === 'native'
  const [sent, setSent] = useState(false)

  const src = `https://tally.so/embed/${encodeURIComponent(formId)}?alignLeft=1&hideTitle=1&transparentBackground=1&dynamicHeight=1`

  useEffect(() => {
    if (isNative || !formId) return
    if (window.Tally) return window.Tally.loadEmbeds()
    if (document.querySelector(`script[src="${TALLY_SCRIPT}"]`)) return
    const script = document.createElement('script')
    script.src = TALLY_SCRIPT
    script.onload = () => window.Tally?.loadEmbeds()
    script.onerror = () => { if (frame.current && !frame.current.src) frame.current.src = src }
    document.body.append(script)
  }, [formId, isNative, src])

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSent(true)
  }

  return (
    <section className="prose">
      <h1>{cfg.heading}</h1>
      <Markdown>{cfg.body}</Markdown>

      {isNative ? (
        <form className="form" style={{ marginTop: '2rem' }} onSubmit={onSubmit}>
          {(cfg.fields ?? []).map((field) => (
            <div key={field.id} className="field">
              <label htmlFor={`contact-${field.id}`}>{field.label}</label>
              {field.type === 'textarea' ? (
                <textarea
                  id={`contact-${field.id}`}
                  name={field.id}
                  rows={4}
                  placeholder={field.placeholder}
                  required={field.required}
                />
              ) : (
                <input
                  id={`contact-${field.id}`}
                  name={field.id}
                  type={field.type === 'select' ? 'text' : field.type}
                  placeholder={field.placeholder}
                  required={field.required}
                />
              )}
            </div>
          ))}
          <button type="submit">{cfg.submitLabel?.trim() || 'Send message'}</button>
          {sent && (
            <p role="status" className="form-status">
              {cfg.successMessage?.trim() || 'Thanks — your message has been received.'}
            </p>
          )}
        </form>
      ) : (
        formId && (
          <iframe
            ref={frame}
            className="tally-form"
            data-tally-src={src}
            loading="lazy"
            width="100%"
            height={276}
            title={cfg.formTitle}
          />
        )
      )}
    </section>
  )
}