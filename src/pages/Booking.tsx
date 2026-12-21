import { useState, type FormEvent, type InputHTMLAttributes } from 'react'
import { booking, useSeo } from '../content'
import Markdown from '../Markdown'
import DatePicker from '../components/DatePicker'
import Select from '../components/Select'
import Stepper from '../components/Stepper'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const SETTINGS = ['indoor', 'outdoor', 'unsure'] as const

const START_TIMES = Array.from({ length: 32 }, (_, i) => {
  const h = 8 + Math.floor(i / 2), m = i % 2 ? 30 : 0
  return {
    value: `${String(h).padStart(2, '0')}:${m ? '30' : '00'}`,
    label: new Date(2000, 0, 1, h, m).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }),
  }
})

type CustomField = {
  id: string
  label: string
  type: 'text' | 'textarea' | 'email' | 'tel' | 'number' | 'select' | 'checkbox'
  placeholder?: string
  helperText?: string
  options?: string
  width?: 'full' | 'half'
  required?: boolean
}

export default function Booking() {
  useSeo('booking')
  const { labels } = booking
  const customFields = ((booking as { customFields?: CustomField[] }).customFields ?? []).filter(
    (f) => f.id?.trim() && f.label?.trim()
  )

  const [service, setService] = useState('')
  const [date, setDate] = useState('')
  const [startTime, setStartTime] = useState('')
  const [hours, setHours] = useState(2)
  const [guests, setGuests] = useState(50)
  const [customValues, setCustomValues] = useState<Record<string, string | boolean>>({})
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [sent, setSent] = useState(false)

  const clear = (name: string) =>
    errors[name] && setErrors(({ [name]: _, ...rest }) => rest)

  const errorProps = (name: string) => ({
    invalid: !!errors[name],
    describedBy: errors[name] ? `${name}-error` : undefined,
  })

  const errorText = (name: string) =>
    errors[name] && <p id={`${name}-error`} className="field-error">{errors[name]}</p>

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const text = (k: string) => String(data.get(k) ?? '').trim()
    const next: Record<string, string> = {}

    for (const k of ['service', 'date', 'startTime', 'location', 'name', 'email'] as const) {
      if (!text(k)) next[k] = booking.errors.required
    }
    if (!next.email && !EMAIL.test(text('email'))) next.email = booking.errors.email

    for (const f of customFields) {
      if (!f.required) continue
      if (f.type === 'checkbox') {
        if (!customValues[f.id]) next[f.id] = booking.errors.required
      } else {
        const val = String(customValues[f.id] ?? text(f.id)).trim()
        if (!val) next[f.id] = booking.errors.required
        else if (f.type === 'email' && !EMAIL.test(val)) next[f.id] = booking.errors.email
      }
    }

    setErrors(next)
    const first = Object.keys(next)[0]
    if (first) {
      const el = document.getElementById(first)
      ;(el?.querySelector<HTMLElement>('[tabindex="0"]') ?? el)?.focus()
      return
    }
    setSent(true)
  }

  const input = (name: string, label: string, props: InputHTMLAttributes<HTMLInputElement> = {}) => {
    const err = name !== 'phone' ? name : undefined
    return (
      <div className="field">
        <label htmlFor={name}>{label}</label>
        <input
          id={name}
          name={name}
          aria-invalid={err && errors[err] ? true : undefined}
          aria-describedby={err && errors[err] ? `${name}-error` : undefined}
          onInput={() => err && clear(err)}
          {...props}
        />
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
          <span id="service-label" className="field-label" onClick={() => document.getElementById('service')?.focus()}>
            {labels.service}
          </span>
          <Select
            id="service"
            name="service"
            labelId="service-label"
            value={service}
            placeholder={labels.choose}
            options={booking.services.map((s) => ({ value: s, label: s }))}
            onChange={(v) => { setService(v); clear('service') }}
            {...errorProps('service')}
          />
          {errorText('service')}
        </div>

        <div className="field">
          <span id="date-label" className="field-label">{labels.date}</span>
          <DatePicker
            id="date"
            name="date"
            labelId="date-label"
            value={date}
            previousLabel={labels.previousMonth}
            nextLabel={labels.nextMonth}
            onChange={(v) => { setDate(v); clear('date') }}
            {...errorProps('date')}
          />
          {errorText('date')}
        </div>

        <div className="field-row">
          <div className="field">
            <span id="startTime-label" className="field-label" onClick={() => document.getElementById('startTime')?.focus()}>
              {labels.startTime}
            </span>
            <Select
              id="startTime"
              name="startTime"
              labelId="startTime-label"
              value={startTime}
              placeholder={labels.choose}
              options={START_TIMES}
              onChange={(v) => { setStartTime(v); clear('startTime') }}
              {...errorProps('startTime')}
            />
            {errorText('startTime')}
          </div>
          <div className="field">
            <label htmlFor="hours">{labels.duration}</label>
            <Stepper
              id="hours"
              name="hours"
              value={hours}
              onChange={setHours}
              min={1}
              max={12}
              decreaseLabel={labels.shorter}
              increaseLabel={labels.longer}
            />
          </div>
        </div>

        <div className="field">
          <label htmlFor="guests">{labels.headcount}</label>
          <Stepper
            id="guests"
            name="guests"
            value={guests}
            onChange={setGuests}
            min={1}
            max={5000}
            decreaseLabel={labels.fewerGuests}
            increaseLabel={labels.moreGuests}
          />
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

        {customFields.length > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1.25rem' }}>
            {customFields.map((f) => {
              const span = f.width === 'half' ? 'span 1' : '1 / -1'
              if (f.type === 'checkbox') {
                return (
                  <div key={f.id} className="field" style={{ gridColumn: span }}>
                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem', fontWeight: 400, cursor: 'pointer' }}>
                      <input
                        id={f.id}
                        name={f.id}
                        type="checkbox"
                        checked={Boolean(customValues[f.id])}
                        onChange={(e) => {
                          setCustomValues((prev) => ({ ...prev, [f.id]: e.target.checked }))
                          clear(f.id)
                        }}
                      />
                      <span>{f.label}</span>
                    </label>
                    {f.helperText && <span className="muted" style={{ fontSize: '0.85rem' }}>{f.helperText}</span>}
                    {errorText(f.id)}
                  </div>
                )
              }

              if (f.type === 'select') {
                const opts = (f.options ?? '')
                  .split('\n')
                  .map((o) => o.trim())
                  .filter(Boolean)
                  .map((o) => ({ value: o, label: o }))
                return (
                  <div key={f.id} className="field" style={{ gridColumn: span }}>
                    <span id={`${f.id}-label`} className="field-label">{f.label}</span>
                    <Select
                      id={f.id}
                      name={f.id}
                      labelId={`${f.id}-label`}
                      value={String(customValues[f.id] ?? '')}
                      placeholder={f.placeholder || labels.choose}
                      options={opts}
                      onChange={(v) => {
                        setCustomValues((prev) => ({ ...prev, [f.id]: v }))
                        clear(f.id)
                      }}
                      {...errorProps(f.id)}
                    />
                    {f.helperText && <span className="muted" style={{ fontSize: '0.85rem' }}>{f.helperText}</span>}
                    {errorText(f.id)}
                  </div>
                )
              }

              if (f.type === 'textarea') {
                return (
                  <div key={f.id} className="field" style={{ gridColumn: span }}>
                    <label htmlFor={f.id}>{f.label}</label>
                    <textarea
                      id={f.id}
                      name={f.id}
                      rows={3}
                      placeholder={f.placeholder}
                      value={String(customValues[f.id] ?? '')}
                      onChange={(e) => {
                        setCustomValues((prev) => ({ ...prev, [f.id]: e.target.value }))
                        clear(f.id)
                      }}
                    />
                    {f.helperText && <span className="muted" style={{ fontSize: '0.85rem' }}>{f.helperText}</span>}
                    {errorText(f.id)}
                  </div>
                )
              }

              return (
                <div key={f.id} className="field" style={{ gridColumn: span }}>
                  <label htmlFor={f.id}>{f.label}</label>
                  <input
                    id={f.id}
                    name={f.id}
                    type={f.type}
                    placeholder={f.placeholder}
                    value={String(customValues[f.id] ?? '')}
                    aria-invalid={errors[f.id] ? true : undefined}
                    onChange={(e) => {
                      setCustomValues((prev) => ({ ...prev, [f.id]: e.target.value }))
                      clear(f.id)
                    }}
                  />
                  {f.helperText && <span className="muted" style={{ fontSize: '0.85rem' }}>{f.helperText}</span>}
                  {errorText(f.id)}
                </div>
              )
            })}
          </div>
        )}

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