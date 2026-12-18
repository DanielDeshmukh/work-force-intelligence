import { LOGO_SRC } from '../../agent/constants'

export function AuthTopBar() {
  return (
    <div className="top">
      <span className="lg">
        <img src={LOGO_SRC} alt="Bargad.ai" />
      </span>
      <i />
      <b>Overseas Workforce Intelligence</b>
      <span className="rt" />
    </div>
  )
}

export function PoweredFooter({ fixed = true }: { fixed?: boolean }) {
  if (fixed) {
    return (
      <div className="pw">
        <img src={LOGO_SRC} alt="Powered by Bargad.ai" />
      </div>
    )
  }
  return null
}