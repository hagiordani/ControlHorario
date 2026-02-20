import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'
import type { DateRange, TimeEntry } from '@/types'

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs))
}

// ============================
// Date Formatters
// ============================
export function formatDate(date: string | Date): string {
    const d = typeof date === 'string' ? parseISO(date) : date
    return format(d, "dd 'de' MMMM, yyyy", { locale: es })
}

export function formatTime(datetime: string | Date): string {
    const d = typeof datetime === 'string' ? parseISO(datetime) : datetime
    return format(d, 'HH:mm', { locale: es })
}

export function formatDateTime(datetime: string | Date): string {
    const d = typeof datetime === 'string' ? parseISO(datetime) : datetime
    return format(d, "dd/MM/yyyy HH:mm", { locale: es })
}

export function formatDayOfWeek(date: string | Date): string {
    const d = typeof date === 'string' ? parseISO(date) : date
    return format(d, 'EEEE', { locale: es })
}

export function formatShortDate(date: string | Date): string {
    const d = typeof date === 'string' ? parseISO(date) : date
    return format(d, 'dd/MM', { locale: es })
}

// ============================
// CSV Export
// ============================
export function exportToCSV(entries: TimeEntry[], filename: string = 'control-horario.csv'): void {
    const headers = ['Fecha', 'Hora Entrada', 'Hora Salida', 'Tiempo Pausas (min)', 'Total Horas', 'Estado', 'Notas']

    const rows = entries.map(entry => {
        const totalPauseMinutes = entry.pauses
            ?.filter(p => p.end_time)
            .reduce((sum, p) => {
                const start = new Date(p.start_time)
                const end = new Date(p.end_time!)
                return sum + Math.round((end.getTime() - start.getTime()) / 60000)
            }, 0) ?? 0

        return [
            entry.date,
            formatTime(entry.clock_in),
            entry.clock_out ? formatTime(entry.clock_out) : '-',
            totalPauseMinutes.toString(),
            entry.total_hours !== null ? entry.total_hours.toFixed(2) : '-',
            entry.status,
            entry.notes ?? '',
        ]
    })

    const csvContent = [
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n')

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    link.click()
    URL.revokeObjectURL(url)
}

// ============================
// Helpers
// ============================
export function getInitials(name: string): string {
    return name
        .split(' ')
        .map(n => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
}

export function getDefaultDateRange(filter: 'week' | 'month'): DateRange {
    const now = new Date()
    if (filter === 'week') {
        const start = new Date(now)
        start.setDate(now.getDate() - 6)
        start.setHours(0, 0, 0, 0)
        const end = new Date(now)
        end.setHours(23, 59, 59, 999)
        return { from: start, to: end }
    } else {
        const start = new Date(now.getFullYear(), now.getMonth(), 1)
        const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999)
        return { from: start, to: end }
    }
}

export function todayString(): string {
    return format(new Date(), 'yyyy-MM-dd')
}
