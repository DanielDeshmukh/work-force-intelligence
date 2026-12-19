import type { LucideIcon } from 'lucide-react'
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  Briefcase,
  Check,
  CheckCircle,
  ChevronDown,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Home,
  Mail,
  Menu,
  Plus,
  Search,
  Send,
  Settings,
  Trash2,
  Upload,
  User,
  UserPen,
  UserPlus,
  Users,
  X,
  XCircle,
} from 'lucide-react'

/** Lucide icons used across the app (logout uses FA `FaPowerOff` in DashboardLayout). */
export const APP_ICONS = {
  home: Home,
  users: Users,
  gear: Settings,
  chk: CheckCircle,
  al: AlertCircle,
  clk: Clock,
  plus: Plus,
  inv: UserPlus,
  usr: User,
  menu: Menu,
  close: X,
  send: Send,
  sent: Check,
  edit: UserPen,
  delete: Trash2,
  view: Eye,
  roles: Briefcase,
  download: Download,
  upload: Upload,
  document: FileText,
  email: Mail,
  openInNew: ExternalLink,
  copy: Copy,
  expandMore: ChevronDown,
  search: Search,
  arrowBack: ArrowLeft,
  visibility: Eye,
  visibilityOff: EyeOff,
  verified: CheckCircle,
  notVerified: XCircle,
  pending: Clock,
  apiError: AlertTriangle,
} as const satisfies Record<string, LucideIcon>

/** @deprecated Use APP_ICONS */
export const NAV_ICONS = APP_ICONS

type NavIconProps = {
  icon: LucideIcon
  size?: number
  className?: string
}

export function NavIcon({ icon: Icon, size = 20, className }: NavIconProps) {
  return <Icon size={size} className={className} aria-hidden strokeWidth={2} />
}