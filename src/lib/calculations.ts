import { differenceInMinutes, differenceInSeconds, parseISO, startOfWeek, endOfWeek, startOfMonth, endOfMonth, eachDayOfInterval, format, isWithinInterval } from 'date-fns'
import { es } from 'date-fns/locale'
import type { TimeEntry, Pause, WeeklyStats, MonthlyStats } from '@/types'

// ============================
// Core Calculations
// ============================

export function calculatePauseTotalMinutes(pauses: Pause[]): number {
    return pauses
        .filter(p => p.end_time !== null)
        .reduce((sum, p) => {
            const start = parseISO(p.start_time)
            const end = parseISO(p.end_time!)
            return sum + Math.max(0, differenceInMinutes(end, start))
        }, 0)
}

export function calculateWorkedHours(entry: TimeEntry): number {
    if (!entry.clock_out) return 0
    const clockIn = parseISO(entry.clock_in)
    const clockOut = parseISO(entry.clock_out)
    const totalMinutes = Math.max(0, differenceInMinutes(clockOut, clockIn))
    const pauseMinutes = calculatePauseTotalMinutes(entry.pauses ?? [])
    return Math.max(0, (totalMinutes - pauseMinutes) / 60)
}

export function calculateLiveWorkedSeconds(clockIn: string, activePauseStart?: string | null): number {
    const start = parseISO(clockIn)
    const now = new Date()
    const totalSeconds = Math.max(0, differenceInSeconds(now, start))

    if (activePauseStart) {
        const pauseStart = parseISO(activePauseStart)
        const pausedSeconds = Math.max(0, differenceInSeconds(now, pauseStart))
        return Math.max(0, totalSeconds - pausedSeconds)
    }
    return totalSeconds
}

export function calculateElapsedPauseSeconds(pauseStart: string): number {
    return Math.max(0, differenceInSeconds(new Date(), parseISO(pauseStart)))
}

export function formatDuration(totalSeconds: number): string {
    const hours = Math.floor(totalSeconds / 3600)
    const minutes = Math.floor((totalSeconds % 3600) / 60)
    const seconds = totalSeconds % 60
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

export function formatHoursShort(hours: number): string {
    const h = Math.floor(hours)
    const m = Math.round((hours - h) * 60)
    if (m === 0) return `${h}h`
    return `${h}h ${m}m`
}

// ============================
// Statistics
// ============================

export function getWeeklyStats(entries: TimeEntry[]): WeeklyStats {
    const now = new Date()
    const weekStart = startOfWeek(now, { locale: es, weekStartsOn: 1 })
    const weekEnd = endOfWeek(now, { locale: es, weekStartsOn: 1 })

    const days = eachDayOfInterval({ start: weekStart, end: weekEnd })
    const dailyBreakdown = days.map(day => {
        const dayStr = format(day, 'yyyy-MM-dd')
        const dayEntries = entries.filter(e => e.date === dayStr && e.status === 'completed')
        const hours = dayEntries.reduce((sum, e) => sum + calculateWorkedHours(e), 0)
        return {
            day: format(day, 'EEE', { locale: es }),
            date: dayStr,
            hours: Math.round(hours * 100) / 100,
        }
    })

    const weekEntries = entries.filter(e => {
        const d = parseISO(e.date)
        return isWithinInterval(d, { start: weekStart, end: weekEnd }) && e.status === 'completed'
    })

    const totalHours = weekEntries.reduce((sum, e) => sum + calculateWorkedHours(e), 0)
    const daysWorked = weekEntries.length

    return {
        totalHours: Math.round(totalHours * 100) / 100,
        averageDaily: daysWorked > 0 ? Math.round((totalHours / daysWorked) * 100) / 100 : 0,
        daysWorked,
        dailyBreakdown,
    }
}

export function getMonthlyStats(entries: TimeEntry[]): MonthlyStats {
    const now = new Date()
    const monthStart = startOfMonth(now)
    const monthEnd = endOfMonth(now)

    const monthEntries = entries.filter(e => {
        const d = parseISO(e.date)
        return isWithinInterval(d, { start: monthStart, end: monthEnd }) && e.status === 'completed'
    })

    const totalHours = monthEntries.reduce((sum, e) => sum + calculateWorkedHours(e), 0)
    const daysWorked = monthEntries.length

    // Weekly breakdown for current month
    const weeks: { [key: string]: number } = {}
    monthEntries.forEach(e => {
        const d = parseISO(e.date)
        const weekNum = format(d, "'S'w")
        weeks[weekNum] = (weeks[weekNum] ?? 0) + calculateWorkedHours(e)
    })

    return {
        totalHours: Math.round(totalHours * 100) / 100,
        averageDaily: daysWorked > 0 ? Math.round((totalHours / daysWorked) * 100) / 100 : 0,
        daysWorked,
        monthlyBreakdown: Object.entries(weeks).map(([week, hours]) => ({
            week,
            hours: Math.round(hours * 100) / 100,
        })),
    }
}

export function getTodayStats(entries: TimeEntry[]): { workedSeconds: number; pausedMinutes: number } {
    const today = format(new Date(), 'yyyy-MM-dd')
    const todayEntries = entries.filter(e => e.date === today && e.status === 'completed')
    const workedHours = todayEntries.reduce((sum, e) => sum + calculateWorkedHours(e), 0)
    const pausedMinutes = todayEntries.reduce((sum, e) => sum + calculatePauseTotalMinutes(e.pauses ?? []), 0)
    return {
        workedSeconds: Math.round(workedHours * 3600),
        pausedMinutes,
    }
}
