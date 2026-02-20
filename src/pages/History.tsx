import { useState } from 'react'
import { useTimeEntries } from '@/hooks/useTimeEntries'
import { TimeEntryCard } from '@/components/history/TimeEntryCard'
import { formatDate } from '@/lib/utils'
import { calculateWorkedHours } from '@/lib/calculations'
import { Clock, CalendarDays, Loader2, InboxIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { format, subDays, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from 'date-fns'
import { es } from 'date-fns/locale'

type Filter = 'week' | 'month' | 'all'

export function History() {
    const [filter, setFilter] = useState<Filter>('week')

    const getDateRange = () => {
        const now = new Date()
        if (filter === 'week') return {
            start: format(startOfWeek(now, { weekStartsOn: 1 }), 'yyyy-MM-dd'),
            end: format(endOfWeek(now, { weekStartsOn: 1 }), 'yyyy-MM-dd'),
        }
        if (filter === 'month') return {
            start: format(startOfMonth(now), 'yyyy-MM-dd'),
            end: format(endOfMonth(now), 'yyyy-MM-dd'),
        }
        // all - last 90 days
        return {
            start: format(subDays(now, 90), 'yyyy-MM-dd'),
            end: format(now, 'yyyy-MM-dd'),
        }
    }

    const range = getDateRange()
    const { groupedByDate, isLoading, deleteEntry, updateEntry } = useTimeEntries(range.start, range.end)

    const dates = Object.keys(groupedByDate).sort((a, b) => b.localeCompare(a))
    const totalEntries = Object.values(groupedByDate).flat().length

    const filterOptions: { label: string; value: Filter }[] = [
        { label: 'Esta semana', value: 'week' },
        { label: 'Este mes', value: 'month' },
        { label: 'Últimos 90 días', value: 'all' },
    ]

    return (
        <div className="space-y-6 animate-fade-in-up">
            <div>
                <h1 className="text-2xl font-bold text-gray-800">Historial</h1>
                <p className="text-gray-400 text-sm">Revisa y edita tus registros de jornada</p>
            </div>

            {/* Filter tabs */}
            <div className="flex bg-gray-100 rounded-xl p-1 gap-1 w-fit">
                {filterOptions.map(opt => (
                    <button
                        key={opt.value}
                        onClick={() => setFilter(opt.value)}
                        className={cn(
                            "px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                            filter === opt.value
                                ? "bg-white text-gray-800 shadow-sm"
                                : "text-gray-500 hover:text-gray-700"
                        )}
                    >
                        {opt.label}
                    </button>
                ))}
            </div>

            {/* Summary bar */}
            {totalEntries > 0 && (
                <div className="flex items-center gap-4 text-sm text-gray-500">
                    <span className="flex items-center gap-1.5">
                        <CalendarDays className="w-4 h-4 text-blue-500" />
                        {dates.length} días
                    </span>
                    <span className="flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-purple-500" />
                        {totalEntries} registros
                    </span>
                </div>
            )}

            {/* Content */}
            {isLoading ? (
                <div className="flex flex-col items-center justify-center py-16 gap-3">
                    <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
                    <p className="text-gray-400 text-sm">Cargando registros...</p>
                </div>
            ) : dates.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
                    <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center">
                        <InboxIcon className="w-8 h-8 text-gray-300" />
                    </div>
                    <p className="text-gray-500 font-medium">Sin registros</p>
                    <p className="text-gray-400 text-sm">No hay jornadas registradas en este período</p>
                </div>
            ) : (
                <div className="space-y-6">
                    {dates.map(date => {
                        const dayEntries = groupedByDate[date]
                        const totalHours = dayEntries
                            .filter(e => e.status === 'completed')
                            .reduce((sum, e) => sum + calculateWorkedHours(e), 0)
                        return (
                            <div key={date} className="space-y-3">
                                {/* Day header */}
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-semibold text-gray-700 text-sm">
                                            {formatDate(date)}
                                        </p>
                                        <p className="text-xs text-gray-400 capitalize">
                                            {format(new Date(date + 'T12:00:00'), 'EEEE', { locale: es })}
                                        </p>
                                    </div>
                                    {totalHours > 0 && (
                                        <span className="text-sm font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
                                            {totalHours.toFixed(1)}h
                                        </span>
                                    )}
                                </div>
                                {/* Entries */}
                                <div className="space-y-3">
                                    {dayEntries.map(entry => (
                                        <TimeEntryCard
                                            key={entry.id}
                                            entry={entry}
                                            onDelete={deleteEntry}
                                            onUpdate={updateEntry}
                                        />
                                    ))}
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}
        </div>
    )
}
