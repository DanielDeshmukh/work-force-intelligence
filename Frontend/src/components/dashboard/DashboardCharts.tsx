import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Label,
  LabelList,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { CHART_COLORS, EXP_LEVELS } from '../../data/constants'
import type { Candidate } from '../../types/candidate'
import { EnrollmentInsightChart } from './EnrollmentInsightChart'

type DashboardChartsProps = {
  candidates: Candidate[]
  trades: string[]
}

export function ExperiencePieCard({ candidates }: { candidates: Candidate[] }) {
  const experienceData = EXP_LEVELS.map((name) => ({
    name,
    value: candidates.filter((x) => x.exp === name).length,
  })).filter((d) => d.value > 0)

  const total = candidates.length

  return (
    <>
      <h3 className="ch3">Applicants by experience level</h3>
      <div className="rc">
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={experienceData}
              dataKey="value"
              nameKey="name"
              cy="50%"
              innerRadius={60}
              outerRadius={90}
              paddingAngle={2}
              stroke="none"
            >
              {experienceData.map((d) => {
                const idx = EXP_LEVELS.findIndex((e) => e === d.name)
                return (
                  <Cell
                    key={d.name}
                    fill={CHART_COLORS[(idx >= 0 ? idx : 0) % CHART_COLORS.length]}
                  />
                )
              })}
              <Label
                position="center"
                content={({ viewBox }) => {
                  if (!viewBox || !('cx' in viewBox) || !('cy' in viewBox)) return null
                  const { cx, cy } = viewBox as { cx: number; cy: number }
                  return (
                    <g>
                      <text
                        x={cx}
                        y={cy - 2}
                        textAnchor="middle"
                        style={{ fontSize: 28, fontWeight: 700, fill: 'currentColor' }}
                      >
                        {total}
                      </text>
                      <text
                        x={cx}
                        y={cy + 18}
                        textAnchor="middle"
                        style={{ fontSize: 12, fill: '#62746a' }}
                      >
                        Applicants
                      </text>
                    </g>
                  )
                }}
              />
            </Pie>
            <Tooltip />
            <Legend
              layout="vertical"
              align="right"
              verticalAlign="middle"
              iconType="circle"
              formatter={(v, entry) => `${v}: ${(entry.payload as { value: number }).value}`}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </>
  )
}

export function EnrollmentInsightCard({ candidates }: { candidates: Candidate[] }) {
  return <EnrollmentInsightChart candidates={candidates} />
}

export function TradeBarCard({
  candidates,
  trades,
}: {
  candidates: Candidate[]
  trades: string[]
}) {
  const tradeData = trades.map((name) => ({
    name,
    count: candidates.filter((x) => x.t === name).length,
  }))

  return (
    <>
      <h3 className="ch3">Applicants by trade or work</h3>
      <div className="rc">
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={tradeData} margin={{ top: 22, right: 8, left: -18, bottom: 0 }}>
            <CartesianGrid stroke="#d9e4dd" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="name"
              interval={0}
              angle={-30}
              textAnchor="end"
              height={72}
              tick={{ fontSize: 11 }}
            />
            <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
            <Tooltip cursor={{ fill: '#24aa4d18' }} />
            <Bar
              dataKey="count"
              name="Applicants"
              fill="#24aa4d"
              radius={[6, 6, 0, 0]}
              maxBarSize={34}
            >
              <LabelList dataKey="count" position="top" fontSize={12} fill="currentColor" />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </>
  )
}

/** @deprecated Use split cards on dashboard home */
export function DashboardCharts({ candidates, trades }: DashboardChartsProps) {
  return (
    <div className="row cr">
      <div className="card">
        <ExperiencePieCard candidates={candidates} />
      </div>
      <div className="card">
        <TradeBarCard candidates={candidates} trades={trades} />
      </div>
    </div>
  )
}