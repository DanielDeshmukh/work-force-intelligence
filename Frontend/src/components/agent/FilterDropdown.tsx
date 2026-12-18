import { useEffect, useRef, useState } from 'react'
import { ChevronDown } from '../../agent/icons'

type Props = {
  label: string
  options: readonly string[]
  selected: string[]
  onChange: (next: string[]) => void
}

export function FilterDropdown({ label, options, selected, onChange }: Props) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('click', onDoc)
    return () => document.removeEventListener('click', onDoc)
  }, [])

  const filtered = options.filter((o) =>
    o.toLowerCase().includes(query.trim().toLowerCase()),
  )
  const on = selected.length > 0
  const pillLabel = on
    ? `${label}: ${selected.length === 1 ? selected[0] : `${selected.length} selected`}`
    : label

  function toggle(v: string) {
    const next = selected.includes(v)
      ? selected.filter((x) => x !== v)
      : [...selected, v]
    onChange(next)
  }

  function selectAll(checked: boolean) {
    if (checked) onChange([...new Set([...selected, ...filtered])])
    else onChange(selected.filter((s) => !filtered.includes(s)))
  }

  return (
    <div className="fdd" ref={root}>
      <div className={`fbox ${on ? 'on' : ''}`}>
        <button type="button" className="fm" onClick={() => setOpen((v) => !v)}>
          {pillLabel}
        </button>
        {on ? (
          <button
            type="button"
            className="fx"
            aria-label={`Clear ${label} filter`}
            onClick={() => onChange([])}
          >
            ✕
          </button>
        ) : null}
        <button type="button" className="fv" aria-label={`Open ${label} filter`} onClick={() => setOpen((v) => !v)}>
          <ChevronDown />
        </button>
      </div>
      {open ? (
        <div className="fp">
          <div className="fsrch">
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
                checked={filtered.length > 0 && filtered.every((x) => selected.includes(x))}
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
              filtered.map((o) => (
                <label key={o} className="fo">
                  <input type="checkbox" checked={selected.includes(o)} onChange={() => toggle(o)} />
                  <span>{o}</span>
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
            <button type="button" className="fdn" onClick={() => setOpen(false)}>
              Done
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}