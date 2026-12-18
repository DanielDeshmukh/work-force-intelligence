const VI: Record<string, [string, string]> = {
  Verified: ['#24aa4d', 'M8 12.5l3 3 5-6'],
  'Not Verified': ['#d64545', 'M12 12'],
  Pending: ['#8a9a90', 'M12 7v5l3 2'],
  'API Error': ['#e8912d', 'M12 7v6M12 16.5v.5'],
}

export function VerifyIcon({ status }: { status: string }) {
  const [color, path] = VI[status] || VI.Pending
  return (
    <span className="vi" title={status} aria-label={status}>
      <svg viewBox="0 0 24 24" width={22} height={22} fill="none" stroke={color} strokeWidth="2">
        <circle cx="12" cy="12" r="9" />
        <path d={path} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  )
}