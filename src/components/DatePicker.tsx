import { useEffect, useRef, useState } from 'react'

type Props = {
  id: string
  name: string
  labelId: string
  value: string // "yyyy-MM-dd" or ""
  onChange: (value: string) => void
  previousLabel: string
  nextLabel: string
  invalid?: boolean
  describedBy?: string
}

const pad = (n: number) => String(n).padStart(2, '0')
const toValue = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const fromValue = (v: string) => { const [y, m, d] = v.split('-').map(Number); return new Date(y, m - 1, d) }
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
const addMonths = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth() + n, 1)
const sameDay = (a: Date, b: Date) => toValue(a) === toValue(b)

// An always-open month calendar instead of the browser's date picker. Past days can't be picked.
// Keys on a day: arrows move a day/week, Home/End go to the week's start/end, PageUp/PageDown change month.
export default function DatePicker({ id, name, labelId, value, onChange, previousLabel, nextLabel, invalid, describedBy }: Props) {
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const [focusDay, setFocusDay] = useState(() => (value ? fromValue(value) : today))
  const [month, setMonth] = useState(() => addMonths(focusDay, 0))
  const grid = useRef<HTMLDivElement>(null)
  const moved = useRef(false)

  useEffect(() => {
    if (!moved.current) return
    moved.current = false
    grid.current?.querySelector<HTMLButtonElement>(`[data-day="${toValue(focusDay)}"]`)?.focus()
  }, [focusDay, month])

  const moveTo = (d: Date) => {
    const target = d < today ? today : d
    moved.current = true
    setFocusDay(target)
    setMonth(addMonths(target, 0))
  }

  const keys: Record<string, (d: Date) => Date> = {
    ArrowLeft: (d) => addDays(d, -1),
    ArrowRight: (d) => addDays(d, 1),
    ArrowUp: (d) => addDays(d, -7),
    ArrowDown: (d) => addDays(d, 7),
    Home: (d) => addDays(d, -d.getDay()),
    End: (d) => addDays(d, 6 - d.getDay()),
    PageUp: (d) => new Date(d.getFullYear(), d.getMonth() - 1, Math.min(d.getDate(), 28)),
    PageDown: (d) => new Date(d.getFullYear(), d.getMonth() + 1, Math.min(d.getDate(), 28)),
  }

  const first = month
  const daysInMonth = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
  const cells: (Date | null)[] = [
    ...Array<null>(first.getDay()).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(first.getFullYear(), first.getMonth(), i + 1)),
  ]
  const weekdays = Array.from({ length: 7 }, (_, i) => new Date(2023, 0, 1 + i)) // 1 Jan 2023 was a Sunday
  const tabbable = focusDay.getMonth() === month.getMonth() ? focusDay : first < today ? today : first
  const selected = value ? fromValue(value) : null

  return (
    <div id={id} className="calendar" role="group" aria-labelledby={labelId} aria-describedby={describedBy} data-invalid={invalid || undefined}>
      <input type="hidden" name={name} value={value} />
      <div className="calendar-head">
        <button type="button" className="calendar-nav" aria-label={previousLabel} disabled={addMonths(month, 0) <= addMonths(today, 0)}
          onClick={() => setMonth(addMonths(month, -1))}>‹</button>
        <span className="calendar-title" aria-live="polite">
          {month.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
        </span>
        <button type="button" className="calendar-nav" aria-label={nextLabel} onClick={() => setMonth(addMonths(month, 1))}>›</button>
      </div>
      <div className="calendar-grid" ref={grid}>
        {weekdays.map((d) => (
          <abbr key={d.getDay()} className="calendar-weekday" title={d.toLocaleDateString(undefined, { weekday: 'long' })}>
            {d.toLocaleDateString(undefined, { weekday: 'narrow' })}
          </abbr>
        ))}
        {cells.map((d, i) =>
          d ? (
            <button
              key={i}
              type="button"
              data-day={toValue(d)}
              className={`calendar-day${sameDay(d, today) ? ' today' : ''}`}
              aria-label={d.toLocaleDateString(undefined, { dateStyle: 'full' })}
              aria-pressed={!!selected && sameDay(d, selected)}
              disabled={d < today}
              tabIndex={sameDay(d, tabbable) ? 0 : -1}
              onClick={() => { setFocusDay(d); onChange(toValue(d)) }}
              onKeyDown={(e) => {
                if (!(e.key in keys)) return
                e.preventDefault()
                moveTo(keys[e.key](d))
              }}
            >
              {d.getDate()}
            </button>
          ) : (
            <span key={i} aria-hidden="true" />
          ),
        )}
      </div>
    </div>
  )
}
