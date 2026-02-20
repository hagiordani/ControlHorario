import { useState } from 'react'
import { useTimeEntries } from '@/hooks/useTimeEntries'
import { WeeklyChart } from '@/components/dashboard/WeeklyChart'
import { MonthlyChart } from '@/components/dashboard/MonthlyChart'
import { StatsCard } from '@/components/dashboard/StatsCard'
import { exportToCSV } from '@/lib/utils'
import { getWeeklyStats, getMonthlyStats, calculateWorkedHours } from '@/lib/calculations'
import { Download, Timer, TrendingUp, CalendarDays, BarChart3, Loader2 } from 'lucide-react'
import { format, subDays, startOfMonth, endOfMonth } from 'date-fns'
import { es } from 'date-fns/locale'

export function Reports() {
    const [dateRange, setDateRange] = useState({
        start: format(startOfMonth(new Date()), 'yyyy-MM-dd'),
        end: format(endOfMonth(new Date()), 'yyyy-MM-dd'),
    })

    // Load broader range for stats (all of current month)
    const thirtyDaysAgo = format(subDays(new Date(), 30), 'yyyy-MM-dd')
    const today = format(new Date(), 'yyyy-MM-dd')

    const { entries: allEntries, isLoading } = useTimeEntries(thirtyDaysAgo, today)
    const { entries: rangeEntries } = useTimeEntries(dateRange.start, dateRange.end)

    const weeklyStats = getWeeklyStats(allEntries)
    const monthlyStats = getMonthlyStats(allEntries)

    const totalRangeHours = rangeEntries
        .filter(e => e.status === 'completed')
        .reduce((sum, e) => sum + calculateWorkedHours(e), 0)
    const daysWorkedInRange = new Set(
        rangeEntries.filter(e => e.status === 'completed').map(e => e.date)
    ).size

    const handleExport = () => {
        const filename = `control-horario_${dateRange.start}_${dateRange.end}.csv`
        exportToCSV(rangeEntries, filename)
    }

    return (
        <div className="space-y-6 animate-fade-in-up">
            <div className="flex items-start justify-between flex-wrap gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Reportes</h1>
                    <p className="text-gray-400 text-sm">Análisis de tu tiempo de trabajo</p>
                </div>
                <button
                    onClick={handleExport}
                    disabled={rangeEntries.length === 0}
                    className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold rounded-xl hover:from-blue-600 hover:to-purple-700 transition-all shadow-lg shadow-blue-500/25 disabled:opacity-50 text-sm"
                >
                    <Download className="w-4 h-4" />
                    Exportar CSV
                </button>
            </div>

            {/* Date range filter */}
            <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
                <p className="text-sm font-medium text-gray-600 mb-3">Rango de exportación</p>
                <div className="flex flex-wrap gap-3 items-center">
                    <div className="flex items-center gap-2">
                        <label className="text-xs text-gray-500">Desde:</label>
                        <input
                            type="date"
                            value={dateRange.start}
                            onChange={e => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                            className="text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                        />
                    </div>
                    <div className="flex items-center gap-2">
                        <label className="text-xs text-gray-500">Hasta:</label>
                        <input
                            type="date"
                            value={dateRange.end}
                            onChange={e => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                            className="text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                        />
                    </div>
                </div>
                {rangeEntries.length > 0 && (
                    <div className="mt-3 flex items-center gap-4 text-xs text-gray-500">
                        <span>{rangeEntries.length} registros encontrados</span>
                        <span>{totalRangeHours.toFixed(1)}h totales</span>
                        <span>{daysWorkedInRange} días trabajados</span>
                    </div>
                )}
            </div>

            {isLoading ? (
                <div className="flex items-center justify-center py-16">
                    <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
                </div>
            ) : (
                <>
                    {/* Stats overview */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        <StatsCard
                            title="Horas totales (semana)"
                            value={`${weeklyStats.totalHours.toFixed(1)}h`}
                            subtitle={`${weeklyStats.daysWorked} días`}
                            icon={Timer}
                            color="blue"
                        />
                        <StatsCard
                            title="Promedio diario"
                            value={`${weeklyStats.averageDaily.toFixed(1)}h`}
                            subtitle="Esta semana"
                            icon={TrendingUp}
                            color="purple"
                        />
                        <StatsCard
                            title="Horas mes"
                            value={`${monthlyStats.totalHours.toFixed(1)}h`}
                            subtitle={format(new Date(), 'MMMM', { locale: es })}
                            icon={CalendarDays}
                            color="green"
                        />
                        <StatsCard
                            title="Días trabajados"
                            value={String(monthlyStats.daysWorked)}
                            subtitle="Este mes"
                            icon={BarChart3}
                            color="amber"
                        />
                    </div>

                    {/* Charts */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        <WeeklyChart entries={allEntries} />
                        <MonthlyChart entries={allEntries} />
                    </div>

                    {/* Table */}
                    {rangeEntries.filter(e => e.status === 'completed').length > 0 && (
                        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                            <div className="px-5 py-4 border-b border-gray-50">
                                <h3 className="font-semibold text-gray-700 text-sm">Detalle del período</h3>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="bg-gray-50 text-gray-400 text-xs font-medium uppercase tracking-wider">
                                            <th className="px-5 py-3 text-left">Fecha</th>
                                            <th className="px-5 py-3 text-left">Entrada</th>
                                            <th className="px-5 py-3 text-left">Salida</th>
                                            <th className="px-5 py-3 text-left">Pausas</th>
                                            <th className="px-5 py-3 text-right">Total</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-50">
                                        {rangeEntries
                                            .filter(e => e.status === 'completed')
                                            .map(entry => {
                                                const pauseMin = entry.pauses?.filter(p => p.end_time).reduce((s, p) => s + (p.duration ?? 0), 0) ?? 0
                                                return (
                                                    <tr key={entry.id} className="hover:bg-gray-50/50 transition-colors">
                                                        <td className="px-5 py-3 text-gray-600">{entry.date}</td>
                                                        <td className="px-5 py-3 text-gray-600">{entry.clock_in.slice(11, 16)}</td>
                                                        <td className="px-5 py-3 text-gray-600">{entry.clock_out?.slice(11, 16) ?? '-'}</td>
                                                        <td className="px-5 py-3 text-gray-500">{pauseMin ? `${pauseMin}min` : '-'}</td>
                                                        <td className="px-5 py-3 text-right font-bold text-blue-600">
                                                            {calculateWorkedHours(entry).toFixed(1)}h
                                                        </td>
                                                    </tr>
                                                )
                                            })
                                        }
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    )
}
