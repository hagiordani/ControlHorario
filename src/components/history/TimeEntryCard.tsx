import { useState } from 'react'
import { Clock, LogOut, Coffee, Pencil, Trash2, CheckCircle, AlertCircle, X, Save } from 'lucide-react'
import type { TimeEntry } from '@/types'
import { formatTime } from '@/lib/utils'
import { calculateWorkedHours, formatHoursShort, calculatePauseTotalMinutes } from '@/lib/calculations'
import { cn } from '@/lib/utils'

interface TimeEntryCardProps {
    entry: TimeEntry
    onDelete: (id: string) => void
    onUpdate: (id: string, data: { clock_in: string; clock_out?: string | null; notes?: string }) => void
}

export function TimeEntryCard({ entry, onDelete, onUpdate }: TimeEntryCardProps) {
    const [isEditing, setIsEditing] = useState(false)
    const [editClockIn, setEditClockIn] = useState(entry.clock_in.slice(0, 16))
    const [editClockOut, setEditClockOut] = useState(entry.clock_out?.slice(0, 16) ?? '')
    const [editNotes, setEditNotes] = useState(entry.notes ?? '')
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

    const workedHours = calculateWorkedHours(entry)
    const pauseMinutes = calculatePauseTotalMinutes(entry.pauses ?? [])
    const isActive = entry.status === 'active' || entry.status === 'paused'

    const pauseTypeLabels: Record<string, string> = {
        meal: '🍽️ Comida',
        break: '☕ Descanso',
        other: '⏸️ Otra',
    }

    const statusBadge = {
        active: 'bg-emerald-100 text-emerald-700',
        paused: 'bg-amber-100 text-amber-700',
        completed: 'bg-blue-100 text-blue-700',
    }

    const handleSave = () => {
        onUpdate(entry.id, {
            clock_in: new Date(editClockIn).toISOString(),
            clock_out: editClockOut ? new Date(editClockOut).toISOString() : null,
            notes: editNotes,
        })
        setIsEditing(false)
    }

    return (
        <div className={cn(
            "bg-white rounded-2xl border transition-all duration-200",
            isActive ? "border-blue-200 shadow-md shadow-blue-100/50" : "border-gray-100 shadow-sm",
            "hover:shadow-md"
        )}>
            {/* Header */}
            <div className="p-4 flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                    <div className={cn(
                        "w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0",
                        isActive ? "bg-blue-100" : "bg-gray-100"
                    )}>
                        <Clock className={cn("w-4 h-4", isActive ? "text-blue-600" : "text-gray-500")} />
                    </div>
                    <div>
                        <div className="flex items-center gap-2 flex-wrap">
                            <span className={cn("text-xs font-semibold px-2 py-0.5 rounded-full", statusBadge[entry.status])}>
                                {entry.status === 'active' ? 'Activa' : entry.status === 'paused' ? 'Pausada' : 'Completada'}
                            </span>
                            {entry.edited_manually && (
                                <span className="text-xs text-gray-400 italic flex items-center gap-1">
                                    <Pencil className="w-3 h-3" /> editado
                                </span>
                            )}
                        </div>
                        {!isEditing ? (
                            <div className="mt-1 space-y-0.5">
                                <div className="flex items-center gap-3 text-sm">
                                    <span className="flex items-center gap-1 text-gray-600">
                                        <Clock className="w-3.5 h-3.5 text-emerald-500" />
                                        {formatTime(entry.clock_in)}
                                    </span>
                                    {entry.clock_out && (
                                        <>
                                            <span className="text-gray-300">→</span>
                                            <span className="flex items-center gap-1 text-gray-600">
                                                <LogOut className="w-3.5 h-3.5 text-red-400" />
                                                {formatTime(entry.clock_out)}
                                            </span>
                                        </>
                                    )}
                                </div>
                                {entry.notes && <p className="text-xs text-gray-400 italic">{entry.notes}</p>}
                            </div>
                        ) : (
                            <div className="mt-2 space-y-2">
                                <div className="flex gap-2 items-center">
                                    <span className="text-xs text-gray-500 w-16">Entrada:</span>
                                    <input
                                        type="datetime-local"
                                        value={editClockIn}
                                        onChange={e => setEditClockIn(e.target.value)}
                                        className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                                    />
                                </div>
                                <div className="flex gap-2 items-center">
                                    <span className="text-xs text-gray-500 w-16">Salida:</span>
                                    <input
                                        type="datetime-local"
                                        value={editClockOut}
                                        onChange={e => setEditClockOut(e.target.value)}
                                        className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                                    />
                                </div>
                                <input
                                    type="text"
                                    value={editNotes}
                                    onChange={e => setEditNotes(e.target.value)}
                                    placeholder="Notas (opcional)"
                                    className="w-full text-xs border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                                />
                            </div>
                        )}
                    </div>
                </div>

                {/* Actions */}
                {!isActive && (
                    <div className="flex items-center gap-1 flex-shrink-0">
                        {isEditing ? (
                            <>
                                <button onClick={handleSave}
                                    className="p-1.5 rounded-lg bg-blue-100 text-blue-600 hover:bg-blue-200 transition-colors">
                                    <Save className="w-4 h-4" />
                                </button>
                                <button onClick={() => setIsEditing(false)}
                                    className="p-1.5 rounded-lg bg-gray-100 text-gray-500 hover:bg-gray-200 transition-colors">
                                    <X className="w-4 h-4" />
                                </button>
                            </>
                        ) : (
                            <>
                                <button onClick={() => setIsEditing(true)}
                                    className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors">
                                    <Pencil className="w-4 h-4" />
                                </button>
                                <button onClick={() => setShowDeleteConfirm(true)}
                                    className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors">
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </>
                        )}
                    </div>
                )}
            </div>

            {/* Stats row */}
            {entry.status === 'completed' && (
                <div className="px-4 pb-4 flex items-center gap-4">
                    <div className="flex items-center gap-1.5 text-xs text-gray-500">
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                        <span className="font-semibold text-emerald-700">{formatHoursShort(workedHours)}</span> trabajadas
                    </div>
                    {pauseMinutes > 0 && (
                        <div className="flex items-center gap-1.5 text-xs text-gray-500">
                            <Coffee className="w-3.5 h-3.5 text-amber-500" />
                            {pauseMinutes} min pausas
                        </div>
                    )}
                </div>
            )}

            {/* Pauses list */}
            {(entry.pauses?.length ?? 0) > 0 && (
                <div className="px-4 pb-4 space-y-1">
                    {entry.pauses!.map(pause => (
                        <div key={pause.id} className="flex items-center justify-between text-xs bg-gray-50 rounded-lg px-3 py-1.5">
                            <span className="text-gray-500">{pauseTypeLabels[pause.type]} · {formatTime(pause.start_time)}</span>
                            {pause.end_time && (
                                <span className="text-gray-400">{pause.duration} min</span>
                            )}
                            {!pause.end_time && (
                                <span className="text-amber-500 font-medium">En curso</span>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {/* Delete confirmation */}
            {showDeleteConfirm && (
                <div className="mx-4 mb-4 bg-red-50 rounded-xl p-3 border border-red-100">
                    <div className="flex items-start gap-2 mb-3">
                        <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                        <p className="text-xs text-red-700 font-medium">¿Eliminar este registro? Esta acción no se puede deshacer.</p>
                    </div>
                    <div className="flex gap-2">
                        <button onClick={() => setShowDeleteConfirm(false)}
                            className="flex-1 py-1.5 text-xs rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">
                            Cancelar
                        </button>
                        <button onClick={() => { setShowDeleteConfirm(false); onDelete(entry.id) }}
                            className="flex-1 py-1.5 text-xs rounded-lg bg-red-500 text-white hover:bg-red-600 transition-colors font-medium">
                            Eliminar
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}
