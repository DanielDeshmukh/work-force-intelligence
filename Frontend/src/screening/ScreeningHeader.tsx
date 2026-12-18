import { LOGO_SRC } from '../agent/constants'

export function ScreeningHeader({
  right,
  subtitle,
}: {
  right?: React.ReactNode
  subtitle?: React.ReactNode
}) {
  return (
    <header className="top">
      <span className="lg">
        <img src={LOGO_SRC} alt="Bargad.ai" />
      </span>
      <i />
      <b>Overseas Workforce Intelligence</b>
      <span className="rt">
        {subtitle}
        {right}
        <select
          className="lsel"
          aria-label="Language"
          defaultValue="en"
          onChange={() => {
            /* Hindi DOM translation mirrors HTML tr(); hook for future i18n */
          }}
        >
          <option value="en">English</option>
          <option value="hi">हिन्दी</option>
        </select>
      </span>
    </header>
  )
}