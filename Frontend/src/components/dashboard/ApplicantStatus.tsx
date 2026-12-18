import type { ApplicantStatus } from '../../types/candidate'

const cls: Record<ApplicantStatus, string> = {
  Completed: 'g',
  'Not completed': 'r',
  Absent: 'a',
}

export function ApplicantStatusText({ status }: { status: ApplicantStatus }) {
  return <span className={`stx ${cls[status]}`}>{status}</span>
}