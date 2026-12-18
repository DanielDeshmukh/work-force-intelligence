import { useId, useMemo, useState } from 'react'
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { Candidate } from '../../types/candidate'
import {
  canDrillDeeper,
  drillCrumb,
  enrollmentSeries,
  type EnrollmentDrill,
} from '../../lib/enrollmentInsight'

type EnrollmentInsightChartProps = {
  candidates: Candidate[]
}

type PointPayload = {
  drill?: EnrollmentDrill
  label: string
  count: number
}

function EnrollmentTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean
  payload?: { value?: number }[]
  label?: string | number
}) {
  if (!active || !payload?.length) return null
  const count = payload[0]?.value ?? 0
  return (
    <div className="chart-tip">
      <h4>{String(label)}</h4>
      <p>
        <strong>{count}</strong> application{count === 1 ? '' : 's'}
      </p>
    </div>
  )
}

export function EnrollmentInsightChart({ candidates }: EnrollmentInsightChartProps) {
  const [drill, setDrill] = useState<EnrollmentDrill>({ level: 'year' })
  const gradientId = useId().replace(/:/g, '')

  const data = useMemo(() => enrollmentSeries(candidates, drill), [candidates, drill])
  const crumbs = useMemo(() => drillCrumb(drill), [drill])
  const deeper = canDrillDeeper(drill)
  const yMax = useMemo(() => {
    const peak = Math.max(0, ...data.map((d) => d.count))
    return Math.max(4, Math.ceil(peak * 1.2))
  }, [data])

  function onPoint(payload: PointPayload | undefined) {
    if (payload?.drill) setDrill(payload.drill)
  }

  const showVerticalGrid = drill.level === 'day' || drill.level === 'month'

  return (
    <>
      <div className="chart-head">
        <h3 className="ch3">Applicants enrollment insight</h3>
        <nav className="chart-crumb" aria-label="Enrollment drilldown">
          {crumbs.map((c, i) => (
            <span key={c.label + String(i)}>
              {i > 0 ? <span className="chart-crumb-sep">›</span> : null}
              <button
                type="button"
                className={i === crumbs.length - 1 ? 'chart-crumb on' : 'chart-crumb'}
                onClick={() => setDrill(c.drill)}
              >
                {c.label}
              </button>
            </span>
          ))}
        </nav>
      </div>
      <p className="mu chart-hint">
        {deeper
          ? 'Click a point on the line to drill down — applications made'
          : 'Daily view — use breadcrumbs above to zoom out'}
      </p>
      <div className="rc chart-enroll">
        <ResponsiveContainer width="100%" height={320}>
          <ComposedChart
            data={data}
            margin={{ top: 12, right: 16, left: 4, bottom: drill.level === 'day' ? 4 : 0 }}
          >
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#24aa4d" stopOpacity={0.42} />
                <stop offset="55%" stopColor="#24aa4d" stopOpacity={0.12} />
                <stop offset="100%" stopColor="#24aa4d" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              stroke="#d9e4dd"
              strokeDasharray="4 4"
              vertical={showVerticalGrid}
            />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 11, fill: '#62746a' }}
              axisLine={{ stroke: '#d9e4dd' }}
              tickLine={false}
              interval={drill.level === 'day' ? 'preserveStartEnd' : 0}
              minTickGap={drill.level === 'day' ? 8 : 14}
            />
            <YAxis
              allowDecimals={false}
              domain={[0, yMax]}
              tick={{ fontSize: 11, fill: '#62746a' }}
              axisLine={false}
              tickLine={false}
              width={40}
            />
            <Tooltip content={<EnrollmentTooltip />} cursor={{ stroke: '#24aa4d55' }} />
            <Area
              type="monotone"
              dataKey="count"
              fill={`url(#${gradientId})`}
              stroke="none"
              isAnimationActive
              animationDuration={600}
            />
            <Line
              type="monotone"
              dataKey="count"
              name="Applications"
              stroke="#1d9440"
              strokeWidth={2.75}
              strokeLinecap="round"
              strokeLinejoin="round"
              dot={(props) => {
                const { cx, cy, payload } = props as {
                  cx: number
                  cy: number
                  payload: PointPayload
                }
                if (cx == null || cy == null) return null
                const clickable = Boolean(payload.drill)
                const r = clickable ? 5 : payload.count > 0 ? 4 : 2.5
                return (
                  <circle
                    cx={cx}
                    cy={cy}
                    r={r}
                    fill={payload.count > 0 ? '#24aa4d' : '#b8d4c3'}
                    stroke="#fff"
                    strokeWidth={2}
                    style={{ cursor: clickable ? 'pointer' : 'default' }}
                    onClick={(e) => {
                      e.stopPropagation()
                      onPoint(payload)
                    }}
                  />
                )
              }}
              activeDot={{
                r: 8,
                fill: '#24aa4d',
                stroke: '#fff',
                strokeWidth: 3,
              }}
              isAnimationActive
              animationDuration={600}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </>
  )
}