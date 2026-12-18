import type { ReactNode } from 'react'

type ReportRowProps = {
  label: string
  value: ReactNode
}

export function ReportRow({ label, value }: ReportRowProps) {
  return (
    <div className="rw">
      <span>{label}</span>
      <b>{value}</b>
    </div>
  )
}