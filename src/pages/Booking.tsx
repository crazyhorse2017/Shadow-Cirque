import { useState, type FormEvent, type InputHTMLAttributes } from 'react'
import { booking, useSeo } from '../content'
import Markdown from '../Markdown'
import DatePicker from '../components/DatePicker'
import Select from '../components/Select'
import Stepper from '../components/Stepper'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const SETTINGS = ['indoor', 'outdoor', 'unsure'] as const

// Start times every 30 minutes from 8:00 to 23:30, shown in the visitor's own clock format.
const START_TIMES = Array.from({ length: 32 }, (_, i) => {
  const h = 8 + Math.floor(i / 2), m = i % 2 ? 30 : 0
  return {
    value: `${String(h).padStart(2, '0')}:${m ? '30' : '00'}`,
    label: new Date(2000, 0, 1, h, m).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }),
  }
})

type Required = 'service' | 'date' | 'startTime' | 'location' | 'name' | 'email'

// A booking *request*: the group approves it before anything is confirmed or paid.
// No native browser UI: our own dropdowns, calendar, steppers and error messages (the form has noValidate).
export default function Booking() {
  useSeo('booking')
  const { labels } = booking
  const [service, setService] = useState('')
  const [date, setDate] = useState('')
  const [startTime, setStartTime] = useState('')
  const [hours, setHours] = useState(2)
  const [guests, setGuests] = useState(50)
  const [errors, setErrors] = useState<Partial<Record<Required, string>>>({})
  const [sent, setSent] = useState(false)

  const clear = (name: Required) => errors[name] && setErrors(({ [name]: _, ...rest }) => rest)
  const errorProps = (name: Required) => ({
    invalid: !!errors[name],
    describedBy: errors[name] ? `${name}-error` : undefined,
  })
  const errorText = (name: Required) => errors[name] && <p id={`${name}-error`} className="field-error">{errors[name]}</p>

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const text = (k: string) => String(data.get(k) ?? '').trim()
    const next: typeof errors = {}
    for (const k of ['service', 'date', 'startTime', 'location', 'name', 'email'] as const) {
      if (!text(k)) next[k] = booking.errors.required
    }
    if (!next.email && !EMAIL.test(text('email'))) next.email = booking.errors.email
    setErrors(next)
    const first = Object.keys(next)[0]
    if (first) {
      const el = document.getElementById(first)
      ;(el?.querySelector<HTMLElement>('[tabindex="0"]') ?? el)?.focus()
      return
    }
    // shortcut: requests aren't delivered anywhere yet; send `data` to the group's inbox once a delivery route is chosen.
    setSent(true)
  }

  const input = (name: Required | 'phone', label: string, props: InputHTMLAttributes<HTMLInputElement> = {}) => {
    const err = name !== 'phone' ? name : undefined
    return (
      <div className="field">
        <label htmlFor={name}>{label}</label>
        <input id={name} name={name} aria-invalid={err && errors[err] ? true : undefined}
          aria-describedby={err && errors[err] ? `${name}-error` : undefined}
          onInput={() => err && clear(err)} {...props} />
        {err && errorText(err)}
      </div>
    )
  }

  return (
    <section className="prose">
      <h1>{booking.heading}</h1>
      <Markdown>{booking.intro}</Markdown>
      <p className="muted">{booking.approvalNote}</p>
      <form className="form" noValidate onSubmit={submit}>
        <div className="field">
          <span id="service-label" className="field-label" onClick={() => document.getElementById('service')?.focus()}>{labels.service}</span>
          <Select id="service" name="service" labelId="service-label" value={service} placeholder={labels.choose}
            options={booking.services.map((s) => ({ value: s, label: s }))}
            onChange={(v) => { setService(v); clear('service') }} {...errorProps('service')} />
          {errorText('service')}
        </div>

        <div className="field">
          <span id="date-label" className="field-label">{labels.date}</span>
          <DatePicker id="date" name="date" labelId="date-label" value={date}
            previousLabel={labels.previousMonth} nextLabel={labels.nextMonth}
            onChange={(v) => { setDate(v); clear('date') }} {...errorProps('date')} />
          {errorText('date')}
        </div>

        <div className="field-row">
          <div className="field">
            <span id="startTime-label" className="field-label" onClick={() => document.getElementById('startTime')?.focus()}>{labels.startTime}</span>
            <Select id="startTime" name="startTime" labelId="startTime-label" value={startTime} placeholder={labels.choose}
              options={START_TIMES} onChange={(v) => { setStartTime(v); clear('startTime') }} {...errorProps('startTime')} />
            {errorText('startTime')}
          </div>
          <div className="field">
            <label htmlFor="hours">{labels.duration}</label>
            <Stepper id="hours" name="hours" value={hours} onChange={setHours} min={1} max={12}
              decreaseLabel={labels.shorter} increaseLabel={labels.longer} />
          </div>
        </div>

        <div className="field">
          <label htmlFor="guests">{labels.headcount}</label>
          <Stepper id="guests" name="guests" value={guests} onChange={setGuests} min={1} max={5000}
            decreaseLabel={labels.fewerGuests} increaseLabel={labels.moreGuests} />
        </div>

        {input('location', labels.location, { autoComplete: 'street-address' })}

        <fieldset className="field">
          <legend>{labels.setting}</legend>
          <div className="pills">
            {SETTINGS.map((s) => (
              <label key={s} className="pill">
                <input type="radio" name="setting" value={s} defaultChecked={s === 'unsure'} />
                {booking.settingOptions[s]}
              </label>
            ))}
          </div>
        </fieldset>

        {input('name', labels.name, { autoComplete: 'name' })}
        {input('email', labels.email, { type: 'email', autoComplete: 'email' })}
        {input('phone', labels.phone, { type: 'tel', autoComplete: 'tel' })}

        <div className="field">
          <label htmlFor="notes">{labels.notes}</label>
          <textarea id="notes" name="notes" rows={4} />
        </div>

        <button type="submit">{labels.submit}</button>
        {sent && <p role="status" className="form-status">{booking.notConnectedText}</p>}
      </form>
    </section>
  )
}
