import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { getWeeklyStats } from '@/lib/calculations'
import type { TimeEntry } from '@/types'

interface WeeklyChartProps {
    entries: TimeEntry[]
}

export function WeeklyChart({ entries }: WeeklyChartProps) {
    const stats = getWeeklyStats(entries)
    const data = stats.dailyBreakdown

    return (
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-4">
                <div>
                    <h3 className="font-semibold text-gray-800 text-sm">Esta semana</h3>
                    <p className="text-gray-400 text-xs mt-0.5">{stats.totalHours.toFixed(1)}h totales · {stats.daysWorked} días</p>
                </div>
                <div className="text-right">
                    <p className="text-blue-600 font-bold">{stats.averageDaily.toFixed(1)}h</p>
                    <p className="text-gray-400 text-xs">promedio diario</p>
                </div>
            </div>
            <ResponsiveContainer width="100%" height={160}>
                <BarChart data={data} barSize={24}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                    <XAxis
                        dataKey="day"
                        tickLine={false}
                        axisLine={false}
                        tick={{ fill: '#9ca3af', fontSize: 11 }}
                    />
                    <YAxis
                        tickLine={false}
                        axisLine={false}
                        tick={{ fill: '#9ca3af', fontSize: 11 }}
                        tickFormatter={v => `${v}h`}
                    />
                    <Tooltip
                        content={({ active, payload, label }) => {
                            if (!active || !payload?.length) return null
                            return (
                                <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-3 text-xs">
                                    <p className="font-semibold text-gray-700 capitalize mb-1">{label}</p>
                                    <p className="text-blue-600 font-bold">{payload[0].value}h trabajadas</p>
                                </div>
                            )
                        }}
                    />
                    <Bar dataKey="hours" radius={[6, 6, 0, 0]}>
                        {data.map((entry, index) => (
                            <Cell
                                key={index}
                                fill={entry.hours > 0 ? 'url(#barGradient)' : '#f3f4f6'}
                            />
                        ))}
                    </Bar>
                    <defs>
                        <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#3B82F6" />
                            <stop offset="100%" stopColor="#8B5CF6" />
                        </linearGradient>
                    </defs>
                </BarChart>
            </ResponsiveContainer>
        </div>
    )
}
