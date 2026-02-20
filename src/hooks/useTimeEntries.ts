import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import type { TimeEntry } from '@/types'
import { toast } from 'sonner'
import { format } from 'date-fns'
import { calculateWorkedHours } from '@/lib/calculations'

export function useTimeEntries(startDate?: string, endDate?: string) {
    const { user } = useAuth()
    const [entries, setEntries] = useState<TimeEntry[]>([])
    const [isLoading, setIsLoading] = useState(false)

    const fetch = useCallback(async () => {
        if (!user) return
        setIsLoading(true)
        try {
            let query = supabase
                .from('time_entries')
                .select('*, pauses(*)')
                .eq('user_id', user.id)
                .order('date', { ascending: false })
                .order('clock_in', { ascending: false })

            if (startDate) query = query.gte('date', startDate)
            if (endDate) query = query.lte('date', endDate)

            const { data, error } = await query
            if (error) throw error
            setEntries((data ?? []) as TimeEntry[])
        } catch {
            toast.error('Error al cargar los registros')
        } finally {
            setIsLoading(false)
        }
    }, [user, startDate, endDate])

    useEffect(() => { fetch() }, [fetch])

    async function deleteEntry(id: string) {
        try {
            const { error } = await supabase.from('time_entries').delete().eq('id', id)
            if (error) throw error
            setEntries(prev => prev.filter(e => e.id !== id))
            toast.success('Registro eliminado')
        } catch {
            toast.error('Error al eliminar el registro')
        }
    }

    async function updateEntry(id: string, data: { clock_in: string; clock_out?: string | null; notes?: string }) {
        try {
            const entry = entries.find(e => e.id === id)
            let total_hours: number | null = null
            if (data.clock_out && entry) {
                const updated: TimeEntry = { ...entry, clock_in: data.clock_in, clock_out: data.clock_out }
                total_hours = calculateWorkedHours(updated)
            }

            const { error } = await supabase
                .from('time_entries')
                .update({ ...data, total_hours, edited_manually: true, updated_at: new Date().toISOString() })
                .eq('id', id)
            if (error) throw error

            setEntries(prev => prev.map(e => e.id === id ? { ...e, ...data, total_hours, edited_manually: true } : e))
            toast.success('Registro actualizado')
        } catch {
            toast.error('Error al actualizar el registro')
        }
    }

    // Group entries by date
    const groupedByDate = entries.reduce<Record<string, TimeEntry[]>>((acc, entry) => {
        const date = entry.date
        if (!acc[date]) acc[date] = []
        acc[date].push(entry)
        return acc
    }, {})

    return { entries, groupedByDate, isLoading, refetch: fetch, deleteEntry, updateEntry }
}

export function useStats() {
    const { entries } = useTimeEntries(
        format(new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1), 'yyyy-MM-dd'),
        format(new Date(), 'yyyy-MM-dd')
    )
    return entries
}
