import { NavIcon } from '../dashboard/NavIcon'

const ICONS: Record<string, { slug: string; paths: string }> = {
  Verified: {
    slug: 'ok',
    paths: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/>',
  },
  'Not Verified': {
    slug: 'bad',
    paths: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3" fill="currentColor"/>',
  },
  Pending: {
    slug: 'wait',
    paths: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  },
  'API Error': {
    slug: 'warn',
    paths: '<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5v.5"/>',
  },
}

type VerificationStatusProps = {
  value: string
}

export function VerificationStatus({ value }: VerificationStatusProps) {
  const icon = ICONS[value] ?? ICONS.Pending
  return (
    <span className={`vi vi-${icon.slug}`} title={value} aria-label={value}>
      <NavIcon paths={icon.paths} size={22} />
    </span>
  )
}