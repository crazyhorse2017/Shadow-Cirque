import { useEffect, useState } from 'react'

type Props = {
  id: string
  name: string
  value: number
  onChange: (n: number) => void
  min: number
  max: number
  decreaseLabel: string
  increaseLabel: string
}

// Number field with our own − / + buttons instead of the browser's spinner.
// ARIA spinbutton: Up/Down step by 1, PageUp/PageDown by 10, Home/End jump to min/max.
export default function Stepper({ id, name, value, onChange, min, max, decreaseLabel, increaseLabel }: Props) {
  const [text, setText] = useState(String(value))
  useEffect(() => setText(String(value)), [value])

  const set = (n: number) => {
    const clamped = Math.min(max, Math.max(min, n))
    onChange(clamped)
    setText(String(clamped))
  }

  const keys: Record<string, number> = { ArrowUp: value + 1, ArrowDown: value - 1, PageUp: value + 10, PageDown: value - 10, Home: min, End: max }

  return (
    <div className="stepper">
      <button type="button" tabIndex={-1} aria-label={decreaseLabel} disabled={value <= min} onClick={() => set(value - 1)}>−</button>
      <input
        id={id}
        name={name}
        role="spinbutton"
        inputMode="numeric"
        aria-valuenow={value}
        aria-valuemin={min}
        aria-valuemax={max}
        value={text}
        onChange={(e) => setText(e.target.value.replace(/\D/g, '').slice(0, String(max).length))}
        onBlur={() => set(parseInt(text, 10) || min)}
        onKeyDown={(e) => {
          if (!(e.key in keys)) return
          e.preventDefault()
          set(keys[e.key])
        }}
      />
      <button type="button" tabIndex={-1} aria-label={increaseLabel} disabled={value >= max} onClick={() => set(value + 1)}>+</button>
    </div>
  )
}
