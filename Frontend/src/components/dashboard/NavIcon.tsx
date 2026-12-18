import type { IconType } from 'react-icons'
import {
  FaArrowLeft,
  FaBars,
  FaBriefcase,
  FaCheck,
  FaCheckCircle,
  FaChevronDown,
  FaClock,
  FaCog,
  FaCopy,
  FaDownload,
  FaEnvelope,
  FaExclamationCircle,
  FaExclamationTriangle,
  FaExternalLinkAlt,
  FaEye,
  FaEyeSlash,
  FaFileAlt,
  FaHome,
  FaPaperPlane,
  FaPlus,
  FaPowerOff,
  FaSearch,
  FaTimes,
  FaTimesCircle,
  FaRegTrashAlt,
  FaUpload,
  FaUserEdit,
  FaUser,
  FaUserPlus,
  FaUsers,
} from 'react-icons/fa'

/** Font Awesome 5 icons used across the app */
export const APP_ICONS = {
  home: FaHome,
  users: FaUsers,
  gear: FaCog,
  chk: FaCheckCircle,
  al: FaExclamationCircle,
  clk: FaClock,
  plus: FaPlus,
  inv: FaUserPlus,
  signOut: FaPowerOff,
  power: FaPowerOff,
  usr: FaUser,
  menu: FaBars,
  close: FaTimes,
  send: FaPaperPlane,
  sent: FaCheck,
  edit: FaUserEdit,
  delete: FaRegTrashAlt,
  view: FaEye,
  roles: FaBriefcase,
  download: FaDownload,
  upload: FaUpload,
  document: FaFileAlt,
  email: FaEnvelope,
  openInNew: FaExternalLinkAlt,
  copy: FaCopy,
  expandMore: FaChevronDown,
  search: FaSearch,
  arrowBack: FaArrowLeft,
  visibility: FaEye,
  visibilityOff: FaEyeSlash,
  verified: FaCheckCircle,
  notVerified: FaTimesCircle,
  pending: FaClock,
  apiError: FaExclamationTriangle,
} as const satisfies Record<string, IconType>

/** @deprecated Use APP_ICONS */
export const NAV_ICONS = APP_ICONS

type NavIconProps = {
  icon: IconType
  size?: number
  className?: string
}

export function NavIcon({ icon: Icon, size = 20, className }: NavIconProps) {
  return <Icon size={size} className={className} aria-hidden />
}