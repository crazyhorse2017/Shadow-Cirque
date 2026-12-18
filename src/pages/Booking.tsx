import { useState, type FormEvent, type InputHTMLAttributes } from 'react'
import { useSearchParams } from 'react-router-dom'
import { booking, formatShowDate, upcomingShows, useSeo } from '../content'

const MAX_TICKETS = 10
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type FieldName = 'name' | 'email'

// No native browser UI: the show picker is a styled radio list, tickets use our own stepper,
// and validation messages are ours (the form has noValidate, so no browser pop-ups).
export default function Booking() {
  useSeo('booking')
  const [params] = useSearchParams()
  const bookable = upcomingShows().filter((s) => s.status === 'onSale')
  const [tickets, setTickets] = useState('1')
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({})
  const [sent, setSent] = useState(false)
  const { labels } = booking
  const initial = bookable.some((s) => s.slug === params.get('show')) ? params.get('show') : bookable[0]?.slug

  const ticketCount = Math.min(MAX_TICKETS, Math.max(1, parseInt(tickets, 10) || 1))

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)
    const name = String(data.get('name') ?? '').trim()
    const email = String(data.get('email') ?? '').trim()
    const next: typeof errors = {}
    if (!name) next.name = booking.errors.required
    if (!email) next.email = booking.errors.required
    else if (!EMAIL.test(email)) next.email = booking.errors.email
    setErrors(next)
    const first = Object.keys(next)[0]
    if (first) return (form.elements.namedItem(first) as HTMLElement).focus()
    // shortcut: the form is not connected to any booking service yet; send `data` somewhere when one is chosen.
    setSent(true)
  }

  const field = (name: FieldName, label: string, props: InputHTMLAttributes<HTMLInputElement>) => (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        aria-invalid={!!errors[name]}
        aria-describedby={errors[name] ? `${name}-error` : undefined}
        onInput={() => errors[name] && setErrors(({ [name]: _, ...rest }) => rest)}
        {...props}
      />
      {errors[name] && <p id={`${name}-error`} className="field-error">{errors[name]}</p>}
    </div>
  )

  return (
    <section className="prose">
      <h1>{booking.heading}</h1>
      <p className="muted">{booking.intro}</p>
      {bookable.length === 0 ? (
        <p>{booking.noShowsText}</p>
      ) : (
        <form className="form" noValidate onSubmit={submit}>
          <fieldset className="field">
            <legend>{labels.show}</legend>
            <div className="choices">
              {bookable.map((s) => (
                <label key={s.slug} className="choice">
                  <input type="radio" name="show" value={s.slug} defaultChecked={s.slug === initial} />
                  <span>
                    <strong>{s.title}</strong>
                    <span className="muted">{formatShowDate(s.date)}, {s.venue}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          {field('name', labels.name, { autoComplete: 'name' })}
          {field('email', labels.email, { type: 'email', autoComplete: 'email' })}
          <div className="field">
            <label htmlFor="tickets">{labels.tickets}</label>
            <div className="stepper">
              <button type="button" aria-label={labels.fewerTickets} disabled={ticketCount <= 1}
                onClick={() => setTickets(String(ticketCount - 1))}>−</button>
              <input id="tickets" name="tickets" inputMode="numeric" value={tickets}
                onChange={(e) => setTickets(e.target.value.replace(/\D/g, '').slice(0, 2))}
                onBlur={() => setTickets(String(ticketCount))} />
              <button type="button" aria-label={labels.moreTickets} disabled={ticketCount >= MAX_TICKETS}
                onClick={() => setTickets(String(ticketCount + 1))}>+</button>
            </div>
          </div>
          <div className="field">
            <label htmlFor="notes">{labels.notes}</label>
            <textarea id="notes" name="notes" rows={4} />
          </div>
          <button type="submit">{labels.submit}</button>
          {sent && <p role="status" className="form-status">{booking.notConnectedText}</p>}
        </form>
      )}
    </section>
  )
}
