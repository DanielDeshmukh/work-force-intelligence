import { ST_LABELS } from './constants'

export function ScreeningProgress({ cur }: { cur: number }) {
  const p = Math.round((cur / 6) * 100)
  return (
    <div className="pg">
      <div className="pgh">
        <span>Your progress</span>
        <b>{p}% complete</b>
      </div>
      <div className="trk">
        <i style={{ width: `${p}%` }} />
      </div>
      <div className="stp">
        {ST_LABELS.map((s, i) => (
          <div key={s} className={`st ${i < cur ? 'dn' : i === cur ? 'on' : ''}`}>
            <b>{i < cur ? '✓' : i + 1}</b>
            {s}
          </div>
        ))}
      </div>
    </div>
  )
}