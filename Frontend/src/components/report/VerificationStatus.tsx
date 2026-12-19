import type { LucideIcon } from 'lucide-react'
import { iconTip } from '../../lib/iconTip'
import { APP_ICONS, NavIcon } from '../dashboard/NavIcon'

const ICONS: Record<string, { slug: string; icon: LucideIcon }> = {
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
    <span className={`vi vi-${meta.slug}`} {...iconTip(value)}>
      <NavIcon icon={meta.icon} size={22} />
    </span>
  )
}