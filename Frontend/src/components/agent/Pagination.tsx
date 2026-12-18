import type { ReactNode } from 'react'

type Props = {
  page: number
  totalPages: number
  onPage: (p: number) => void
}

export function Pagination({ page, totalPages, onPage }: Props) {
  if (totalPages < 2) return null
  const nums: number[] = []
  for (let i = 1; i <= totalPages; i++) {
    if (totalPages <= 7 || i === 1 || i === totalPages || Math.abs(i - page) <= 1) nums.push(i)
  }
  let last = 0
  const parts: ReactNode[] = []
  nums.forEach((i) => {
    if (i - last > 1) parts.push(<span key={`e${i}`} className="pge">…</span>)
    parts.push(
      <button
        key={i}
        type="button"
        className={`pgb pc ${i === page ? 'on' : ''}`}
        onClick={() => onPage(i)}
      >
        {i}
      </button>,
    )
    last = i
  })
  return (
    <div className="pgr">
      <button
        type="button"
        className="pgb pn"
        disabled={page === 1}
        onClick={() => onPage(page - 1)}
      >
        ‹ Previous
      </button>
      {parts}
      <button
        type="button"
        className="pgb pn"
        disabled={page === totalPages}
        onClick={() => onPage(page + 1)}
      >
        Next ›
      </button>
    </div>
  )
}