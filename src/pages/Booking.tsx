import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { booking, formatShowDate, upcomingShows, useSeo } from '../content'

const MAX_TICKETS = 10

export default function Booking() {
  useSeo('booking')
  const [params] = useSearchParams()
  const [sent, setSent] = useState(false)
  const bookable = upcomingShows().filter((s) => s.status === 'onSale')
  const { labels } = booking

  return (
    <section className="prose">
      <h1>{booking.heading}</h1>
      <p className="muted">{booking.intro}</p>
      {bookable.length === 0 ? (
        <p>{booking.noShowsText}</p>
      ) : (
        // shortcut: the form is not connected to any booking service yet; wire up onSubmit when one is chosen.
        <form className="card form" onSubmit={(e) => { e.preventDefault(); setSent(true) }}>
          <label>
            {labels.show}
            <select name="show" defaultValue={params.get('show') ?? bookable[0].slug} required>
              {bookable.map((s) => (
                <option key={s.slug} value={s.slug}>{s.title} — {formatShowDate(s.date)}</option>
              ))}
            </select>
          </label>
          <label>
            {labels.name}
            <input name="name" autoComplete="name" required />
          </label>
          <label>
            {labels.email}
            <input name="email" type="email" autoComplete="email" required />
          </label>
          <label>
            {labels.tickets}
            <input name="tickets" type="number" min={1} max={MAX_TICKETS} defaultValue={1} required />
          </label>
          <label>
            {labels.notes}
            <textarea name="notes" rows={4} />
          </label>
          <button type="submit">{labels.submit}</button>
          {sent && <p role="status">{booking.notConnectedText}</p>}
        </form>
      )}
    </section>
  )
}
