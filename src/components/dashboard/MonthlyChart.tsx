import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { getMonthlyStats } from '@/lib/calculations'
import type { TimeEntry } from '@/types'
import { format, getDaysInMonth, startOfMonth } from 'date-fns'
import { es } from 'date-fns/locale'
import { calculateWorkedHours } from '@/lib/calculations'

interface MonthlyChartProps {
    entries: TimeEntry[]
}

export function MonthlyChart({ entries }: MonthlyChartProps) {
    const stats = getMonthlyStats(entries)
    const now = new Date()
    const daysInMonth = getDaysInMonth(now)
    const monthStart = startOfMonth(now)

    // Build daily data for the full month
    const data = Array.from({ length: daysInMonth }, (_, i) => {
        const d = new Date(monthStart)
        d.setDate(i + 1)
        const dateStr = format(d, 'yyyy-MM-dd')
        const dayEntries = entries.filter(e => e.date === dateStr && e.status === 'completed')
        const hours = dayEntries.reduce((sum, e) => sum + calculateWorkedHours(e), 0)
        return {
            day: format(d, 'd', { locale: es }),
            hours: Math.round(hours * 10) / 10,
        }
    })

    return (
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-4">
                <div>
                    <h3 className="font-semibold text-gray-800 text-sm">Este mes</h3>
                    <p className="text-gray-400 text-xs mt-0.5">{format(now, 'MMMM yyyy', { locale: es })}</p>
                </div>
                <div className="text-right">
                    <p className="text-purple-600 font-bold">{stats.totalHours.toFixed(1)}h</p>
                    <p className="text-gray-400 text-xs">{stats.daysWorked} días trabajados</p>
                </div>
            </div>
            <ResponsiveContainer width="100%" height={160}>
                <AreaChart data={data}>
                    <defs>
                        <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                    <XAxis
                        dataKey="day"
                        tickLine={false}
                        axisLine={false}
                        tick={{ fill: '#9ca3af', fontSize: 10 }}
                        interval={4}
                    />
                    <YAxis
                        tickLine={false}
                        axisLine={false}
                        tick={{ fill: '#9ca3af', fontSize: 10 }}
                        tickFormatter={v => `${v}h`}
                    />
                    <Tooltip
                        content={({ active, payload, label }) => {
                            if (!active || !payload?.length) return null
                            return (
                                <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-3 text-xs">
                                    <p className="font-semibold text-gray-700 mb-1">Día {label}</p>
                                    <p className="text-purple-600 font-bold">{payload[0].value}h</p>
                                </div>
                            )
                        }}
                    />
                    <Area type="monotone" dataKey="hours" stroke="#8B5CF6" strokeWidth={2} fill="url(#areaGradient)" />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    )
}
