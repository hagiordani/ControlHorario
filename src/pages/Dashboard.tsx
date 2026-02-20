import { useTimeTracking } from '@/contexts/TimeTrackingContext'
import { useTimeEntries } from '@/hooks/useTimeEntries'
import { CurrentStatus } from '@/components/time-tracking/CurrentStatus'
import { TimeClockControls } from '@/components/time-tracking/TimeClockControls'
import { PauseControls } from '@/components/time-tracking/PauseControls'
import { StatsCard } from '@/components/dashboard/StatsCard'
import { WeeklyChart } from '@/components/dashboard/WeeklyChart'
import { Clock, Timer, Coffee, TrendingUp } from 'lucide-react'
import { getWeeklyStats, getTodayStats, formatDuration } from '@/lib/calculations'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

export function Dashboard() {
    const { currentEntry, activePause } = useTimeTracking()

    // Fetch last 30 days
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
    const { entries } = useTimeEntries(format(thirtyDaysAgo, 'yyyy-MM-dd'))

    const weeklyStats = getWeeklyStats(entries)
    const todayStats = getTodayStats(entries)
    const pauseCount = currentEntry?.pauses?.filter(p => p.end_time).length ?? 0

    return (
        <div className="space-y-6 animate-fade-in-up">
            {/* Page title */}
            <div>
                <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
                <p className="text-gray-400 text-sm capitalize">{format(new Date(), "EEEE, d 'de' MMMM", { locale: es })}</p>
            </div>

            {/* Main clock section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Status + timer */}
                <div className="space-y-4">
                    <CurrentStatus />
                    <TimeClockControls />
                    {currentEntry && <PauseControls />}
                </div>

                {/* Today's summary */}
                <div className="space-y-4">
                    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                        <h3 className="font-semibold text-gray-700 text-sm mb-4 flex items-center gap-2">
                            <Clock className="w-4 h-4 text-blue-500" />
                            Resumen de hoy
                        </h3>
                        <div className="space-y-3">
                            <div className="flex justify-between items-center py-2 border-b border-gray-50">
                                <span className="text-gray-500 text-sm">Tiempo trabajado</span>
                                <span className="font-bold text-gray-800">
                                    {currentEntry
                                        ? <span className="text-emerald-600">En curso</span>
                                        : formatDuration(todayStats.workedSeconds)
                                    }
                                </span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-gray-50">
                                <span className="text-gray-500 text-sm">Tiempo en pausas</span>
                                <span className="font-semibold text-gray-700">{todayStats.pausedMinutes}min</span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-gray-50">
                                <span className="text-gray-500 text-sm">Estado actual</span>
                                <span className={`font-semibold text-sm ${!currentEntry ? 'text-gray-400' :
                                    currentEntry.status === 'paused' ? 'text-amber-600' : 'text-emerald-600'
                                    }`}>
                                    {!currentEntry ? 'Fuera de jornada' :
                                        currentEntry.status === 'paused' ? 'En pausa' : 'Trabajando'}
                                </span>
                            </div>
                            {currentEntry && (
                                <div className="flex justify-between items-center py-2">
                                    <span className="text-gray-500 text-sm">Pausas realizadas</span>
                                    <span className="font-semibold text-gray-700">{pauseCount}</span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Active pause info */}
                    {activePause && (
                        <div className="bg-amber-50 rounded-2xl p-4 border border-amber-100 flex items-center gap-3 animate-fade-in-up">
                            <Coffee className="w-6 h-6 text-amber-500 flex-shrink-0" />
                            <div>
                                <p className="font-semibold text-amber-700 text-sm">Pausa activa</p>
                                <p className="text-amber-500 text-xs">
                                    Iniciada a las {format(new Date(activePause.start_time), 'HH:mm')}
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Weekly stats cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatsCard
                    title="Horas semana"
                    value={`${weeklyStats.totalHours.toFixed(1)}h`}
                    subtitle={`${weeklyStats.daysWorked} días trabajados`}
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
                    title="Días trabajados"
                    value={String(weeklyStats.daysWorked)}
                    subtitle="Esta semana"
                    icon={Clock}
                    color="green"
                />
                <StatsCard
                    title="Pausas hoy"
                    value={String(pauseCount)}
                    subtitle={`${todayStats.pausedMinutes} min en total`}
                    icon={Coffee}
                    color="amber"
                />
            </div>

            {/* Weekly chart */}
            <WeeklyChart entries={entries} />
        </div>
    )
}
