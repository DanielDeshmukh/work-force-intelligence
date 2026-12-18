import { APP_ICONS, NavIcon } from './dashboard/NavIcon'

type IconProps = { size?: number; className?: string }

export function IconEye({ size = 20, className }: IconProps) {
  return <NavIcon icon={APP_ICONS.visibility} size={size} className={className} />
}

export function IconEyeSlash({ size = 20, className }: IconProps) {
  return <NavIcon icon={APP_ICONS.visibilityOff} size={size} className={className} />
}

export function IconArrowLeft({ size = 15, className }: IconProps) {
  return <NavIcon icon={APP_ICONS.arrowBack} size={size} className={className} />
}