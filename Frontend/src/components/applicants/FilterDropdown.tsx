import { useEffect, useId, useRef, useState } from 'react'
import { NavIcon } from '../dashboard/NavIcon'

type FilterDropdownProps = {
  label: string
  options: string[]
  selected: string[]
  onChange: (next: string[]) => void
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function FilterDropdown({
  label,
  options,
  selected,
  onChange,
  open,
  onOpenChange,
}: FilterDropdownProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const [query, setQuery] = useState('')
  const listId = useId()

  const filtered = options.filter((o) =>
    o.toLowerCase().includes(query.trim().toLowerCase()),
  )
  const active = selected.length > 0
  const buttonLabel = active
    ? `${label}: ${selected.length === 1 ? selected[0] : `${selected.length} selected`}`
    : label

  useEffect(() => {
    if (!open) setQuery('')
  }, [open])

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (!open) return
      if (!rootRef.current?.contains(e.target as Node)) onOpenChange(false)
    }
    document.addEventListener('click', onDocClick)
    return () => document.removeEventListener('click', onDocClick)
  }, [open, onOpenChange])

  function toggle(value: string) {
    const i = selected.indexOf(value)
    if (i < 0) onChange([...selected, value])
    else onChange(selected.filter((x) => x !== value))
  }

  function selectAll(on: boolean) {
    if (on) onChange([...new Set([...selected, ...filtered])])
    else onChange(selected.filter((x) => !filtered.includes(x)))
  }

  const allFilteredSelected =
    filtered.length > 0 && filtered.every((x) => selected.includes(x))

  return (
    <div className="fdd" ref={rootRef}>
      <div className={`fbox${active ? ' on' : ''}`}>
        <button
          type="button"
          className="fm"
          onClick={() => onOpenChange(!open)}
          aria-expanded={open}
          aria-controls={open ? listId : undefined}
        >
          {buttonLabel}
        </button>
        {active ? (
          <button
            type="button"
            className="fx"
            aria-label={`Clear ${label} filter`}
            onClick={() => onChange([])}
          >
            ✕
          </button>
        ) : null}
        <button
          type="button"
          className="fv"
          aria-label={`Open ${label} filter`}
          onClick={() => onOpenChange(!open)}
        >
          <NavIcon paths='<path d="M6 9l6 6 6-6"/>' size={16} />
        </button>
      </div>
      {open ? (
        <div className="fp" id={listId}>
          <div className="fsrch">
            <NavIcon
              paths='<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>'
              size={18}
            />
            <input
              placeholder={`Search ${label.toLowerCase()}`}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="fhd">
            <label className="fo">
              <input
                type="checkbox"
                checked={allFilteredSelected}
                onChange={(e) => selectAll(e.target.checked)}
              />
              <span>Select all</span>
            </label>
            <button type="button" className="fcl" onClick={() => onChange([])}>
              Clear
            </button>
          </div>
          <div className="fls">
            {filtered.length ? (
              filtered.map((opt) => (
                <label key={opt} className="fo">
                  <input
                    type="checkbox"
                    checked={selected.includes(opt)}
                    onChange={() => toggle(opt)}
                  />
                  <span>{opt}</span>
                </label>
              ))
            ) : (
              <div className="mu" style={{ padding: '10px 12px' }}>
                No match
              </div>
            )}
          </div>
          <div className="fft">
            <span>{selected.length} selected</span>
            <button type="button" className="fdn" onClick={() => onOpenChange(false)}>
              Done
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}