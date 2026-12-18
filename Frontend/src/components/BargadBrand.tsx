type BargadBrandProps = {
  compact?: boolean
  className?: string
}

export function BargadBrand({ compact = false, className = '' }: BargadBrandProps) {
  return (
    <span className={`lg${compact ? ' compact' : ''}${className ? ` ${className}` : ''}`}>
      <img src="/logo.png" alt="Bargad.ai" decoding="async" />
    </span>
  )
}