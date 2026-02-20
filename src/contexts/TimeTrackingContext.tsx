import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { todayString } from '@/lib/utils'
import { format } from 'date-fns'
import type { TimeEntry, Pause, PauseType } from '@/types'
import { toast } from 'sonner'

interface TimeTrackingContextType {
    currentEntry: TimeEntry | null
    activePause: Pause | null
    isLoading: boolean
    clockIn: () => Promise<void>
    clockOut: () => Promise<void>
    startPause: (type: PauseType) => Promise<void>
    endPause: () => Promise<void>
    refetch: () => Promise<void>
}

const TimeTrackingContext = createContext<TimeTrackingContextType | undefined>(undefined)

export function TimeTrackingProvider({ children }: { children: ReactNode }) {
    const { user } = useAuth()
    const [currentEntry, setCurrentEntry] = useState<TimeEntry | null>(null)
    const [activePause, setActivePause] = useState<Pause | null>(null)
    const [isLoading, setIsLoading] = useState(false)

    const fetchCurrentEntry = useCallback(async () => {
        if (!user) return
        setIsLoading(true)
        try {
            const today = todayString()
            const { data, error } = await supabase
                .from('time_entries')
                .select('*, pauses(*)')
                .eq('user_id', user.id)
                .eq('date', today)
                .in('status', ['active', 'paused'])
                .order('created_at', { ascending: false })
                .limit(1)
                .maybeSingle()

            if (!error && data) {
                setCurrentEntry(data as TimeEntry)
                // Find active pause
                const pauses = (data.pauses ?? []) as Pause[]
                const active = pauses.find(p => !p.end_time) ?? null
                setActivePause(active)
            } else {
                setCurrentEntry(null)
                setActivePause(null)
            }
        } finally {
            setIsLoading(false)
        }
    }, [user])

    useEffect(() => {
        if (user) fetchCurrentEntry()
    }, [user, fetchCurrentEntry])

    async function clockIn() {
        if (!user) throw new Error('Not authenticated')
        if (currentEntry) {
            toast.error('Ya tienes una jornada activa')
            return
        }
        setIsLoading(true)
        try {
            const now = new Date().toISOString()
            const today = format(new Date(), 'yyyy-MM-dd')
            const { data, error } = await supabase
                .from('time_entries')
                .insert({
                    user_id: user.id,
                    date: today,
                    clock_in: now,
                    status: 'active',
                })
                .select('*, pauses(*)')
                .single()
            if (error) throw error
            setCurrentEntry(data as TimeEntry)
            toast.success('¡Jornada iniciada! Buen trabajo 💪')
        } catch {
            toast.error('Error al iniciar la jornada')
        } finally {
            setIsLoading(false)
        }
    }

    async function clockOut() {
        if (!currentEntry) {
            toast.error('No hay jornada activa')
            return
        }
        if (activePause) {
            toast.error('Finaliza la pausa antes de salir')
            return
        }
        setIsLoading(true)
        try {
            const now = new Date().toISOString()
            const clockIn = new Date(currentEntry.clock_in)
            const clockOut = new Date(now)
            const totalMs = clockOut.getTime() - clockIn.getTime()

            const pauses = currentEntry.pauses ?? []
            const pauseMs = pauses
                .filter(p => p.end_time)
                .reduce((sum, p) => {
                    return sum + (new Date(p.end_time!).getTime() - new Date(p.start_time).getTime())
                }, 0)
            const workedHours = Math.max(0, (totalMs - pauseMs) / 3600000)

            const { error } = await supabase
                .from('time_entries')
                .update({
                    clock_out: now,
                    status: 'completed',
                    total_hours: Math.round(workedHours * 100) / 100,
                })
                .eq('id', currentEntry.id)

            if (error) throw error
            setCurrentEntry(null)
            setActivePause(null)
            toast.success(`¡Jornada finalizada! ${workedHours.toFixed(1)}h trabajadas 🎉`)
        } catch {
            toast.error('Error al finalizar la jornada')
        } finally {
            setIsLoading(false)
        }
    }

    async function startPause(type: PauseType) {
        if (!currentEntry) {
            toast.error('No hay jornada activa')
            return
        }
        if (activePause) {
            toast.error('Ya tienes una pausa activa')
            return
        }
        setIsLoading(true)
        try {
            const now = new Date().toISOString()
            const { data, error } = await supabase
                .from('pauses')
                .insert({
                    time_entry_id: currentEntry.id,
                    start_time: now,
                    type,
                })
                .select()
                .single()
            if (error) throw error

            await supabase.from('time_entries').update({ status: 'paused' }).eq('id', currentEntry.id)

            setActivePause(data as Pause)
            setCurrentEntry(prev => prev ? { ...prev, status: 'paused' } : null)
            const labels: Record<PauseType, string> = { meal: '🍽️ Comida', break: '☕ Descanso', other: '⏸️ Pausa' }
            toast.success(`Pausa iniciada: ${labels[type]}`)
        } catch {
            toast.error('Error al iniciar la pausa')
        } finally {
            setIsLoading(false)
        }
    }

    async function endPause() {
        if (!activePause || !currentEntry) {
            toast.error('No hay pausa activa')
            return
        }
        setIsLoading(true)
        try {
            const now = new Date().toISOString()
            const start = new Date(activePause.start_time)
            const end = new Date(now)
            const duration = Math.round((end.getTime() - start.getTime()) / 60000)

            const { error: pauseError } = await supabase
                .from('pauses')
                .update({ end_time: now, duration })
                .eq('id', activePause.id)
            if (pauseError) throw pauseError

            await supabase.from('time_entries').update({ status: 'active' }).eq('id', currentEntry.id)

            setActivePause(null)
            setCurrentEntry(prev => prev ? { ...prev, status: 'active' } : null)
            toast.success(`Pausa finalizada (${duration} min). ¡A trabajar!`)
            await fetchCurrentEntry()
        } catch {
            toast.error('Error al finalizar la pausa')
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <TimeTrackingContext.Provider value={{
            currentEntry, activePause, isLoading,
            clockIn, clockOut, startPause, endPause, refetch: fetchCurrentEntry,
        }}>
            {children}
        </TimeTrackingContext.Provider>
    )
}

export function useTimeTracking() {
    const ctx = useContext(TimeTrackingContext)
    if (!ctx) throw new Error('useTimeTracking must be used within TimeTrackingProvider')
    return ctx
}
