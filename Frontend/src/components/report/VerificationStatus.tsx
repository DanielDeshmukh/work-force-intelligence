import type { IconType } from 'react-icons'
import { APP_ICONS, NavIcon } from '../dashboard/NavIcon'

const ICONS: Record<string, { slug: string; icon: IconType }> = {
  Verified: { slug: 'ok', icon: APP_ICONS.verified },
  'Not Verified': { slug: 'bad', icon: APP_ICONS.notVerified },
  Pending: { slug: 'wait', icon: APP_ICONS.pending },
  'API Error': { slug: 'warn', icon: APP_ICONS.apiError },
}

type VerificationStatusProps = {
  value: string
}

export function VerificationStatus({ value }: VerificationStatusProps) {
  const meta = ICONS[value] ?? ICONS.Pending
  return (
    <span className={`vi vi-${meta.slug}`} title={value} aria-label={value}>
      <NavIcon icon={meta.icon} size={22} />
    </span>
  )
}