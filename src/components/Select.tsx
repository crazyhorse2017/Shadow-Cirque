import { useEffect, useRef, useState } from 'react'

type Option = { value: string; label: string }
type Props = {
  id: string
  name: string
  labelId: string
  options: Option[]
  value: string
  onChange: (value: string) => void
  placeholder: string
  invalid?: boolean
  describedBy?: string
}

// Our own dropdown instead of the browser's <select>: the WAI-ARIA "select-only combobox" pattern.
// Down/Up/Enter/Space open it; arrows, Home/End and typing move; Enter picks; Escape closes unchanged.
export default function Select({ id, name, labelId, options, value, onChange, placeholder, invalid, describedBy }: Props) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const typed = useRef({ text: '', at: 0 })
  const selectedIndex = options.findIndex((o) => o.value === value)
  const optionId = (i: number) => `${id}-option-${i}`

  useEffect(() => {
    if (open) document.getElementById(optionId(active))?.scrollIntoView({ block: 'nearest' })
  }, [open, active])

  const openAt = (i: number) => { setActive(Math.max(0, i)); setOpen(true) }
  const choose = (i: number) => { onChange(options[i].value); setOpen(false) }

  const typeAhead = (key: string) => {
    const now = Date.now()
    typed.current = { text: (now - typed.current.at < 600 ? typed.current.text : '') + key.toLowerCase(), at: now }
    const from = open ? active : Math.max(0, selectedIndex)
    const order = [...options.keys()].map((k) => (from + k + (typed.current.text.length === 1 ? 1 : 0)) % options.length)
    const hit = order.find((i) => options[i].label.toLowerCase().startsWith(typed.current.text))
    if (hit === undefined) return
    if (open) setActive(hit)
    else onChange(options[hit].value)
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    const last = options.length - 1
    switch (e.key) {
      case 'ArrowDown': e.preventDefault(); if (open) setActive((a) => Math.min(last, a + 1)); else openAt(selectedIndex); break
      case 'ArrowUp': e.preventDefault(); if (open) setActive((a) => Math.max(0, a - 1)); else openAt(selectedIndex); break
      case 'Home': if (open) { e.preventDefault(); setActive(0) } break
      case 'End': if (open) { e.preventDefault(); setActive(last) } break
      case 'Enter': case ' ': e.preventDefault(); if (open) choose(active); else openAt(selectedIndex); break
      case 'Escape': if (open) { e.preventDefault(); setOpen(false) } break
      case 'Tab': if (open) choose(active); break
      default: if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) typeAhead(e.key)
    }
  }

  return (
    <div className="select" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false) }}>
      <input type="hidden" name={name} value={value} />
      <div
        id={id}
        tabIndex={0}
        role="combobox"
        className="select-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-labelledby={labelId}
        aria-activedescendant={open ? optionId(active) : undefined}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        onClick={() => (open ? setOpen(false) : openAt(selectedIndex))}
        onKeyDown={onKeyDown}
      >
        <span className={selectedIndex < 0 ? 'muted' : undefined}>{selectedIndex < 0 ? placeholder : options[selectedIndex].label}</span>
        <svg className="select-chevron" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
          <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      {open && (
        <ul id={`${id}-list`} role="listbox" aria-labelledby={labelId} className="select-list" tabIndex={-1}>
          {options.map((o, i) => (
            <li
              key={o.value}
              id={optionId(i)}
              role="option"
              aria-selected={o.value === value}
              className={i === active ? 'active' : undefined}
              onMouseDown={(e) => e.preventDefault()}
              onMouseMove={() => setActive(i)}
              onClick={() => choose(i)}
            >
              {o.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
