import { useState } from 'react'
import { useTimeTracking } from '@/contexts/TimeTrackingContext'
import { Pause, Play, UtensilsCrossed, Coffee, MoreHorizontal } from 'lucide-react'
import type { PauseType } from '@/types'
import { cn } from '@/lib/utils'

const pauseTypes: { type: PauseType; label: string; icon: React.ElementType; color: string }[] = [
    { type: 'meal', label: 'Comida', icon: UtensilsCrossed, color: 'bg-orange-100 text-orange-600 border-orange-200 hover:bg-orange-200' },
    { type: 'break', label: 'Descanso', icon: Coffee, color: 'bg-blue-100 text-blue-600 border-blue-200 hover:bg-blue-200' },
    { type: 'other', label: 'Otra', icon: MoreHorizontal, color: 'bg-gray-100 text-gray-600 border-gray-200 hover:bg-gray-200' },
]

export function PauseControls() {
    const { currentEntry, activePause, startPause, endPause, isLoading } = useTimeTracking()
    const [showSelector, setShowSelector] = useState(false)

    if (!currentEntry) return null

    if (activePause) {
        return (
            <button
                onClick={endPause}
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-3 py-4 px-6 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold rounded-2xl hover:from-amber-600 hover:to-orange-600 transition-all duration-200 shadow-lg shadow-amber-500/25 disabled:opacity-70 active:scale-95"
            >
                {isLoading ? (
                    <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                    <>
                        <Play className="w-5 h-5" />
                        Reanudar trabajo
                    </>
                )}
            </button>
        )
    }

    if (showSelector) {
        return (
            <div className="space-y-3 animate-fade-in-up">
                <p className="text-sm font-medium text-gray-600 text-center">¿Tipo de pausa?</p>
                <div className="grid grid-cols-3 gap-3">
                    {pauseTypes.map(({ type, label, icon: Icon, color }) => (
                        <button
                            key={type}
                            onClick={async () => {
                                setShowSelector(false)
                                await startPause(type)
                            }}
                            disabled={isLoading}
                            className={cn(
                                "flex flex-col items-center gap-2 py-4 px-3 rounded-xl border-2 font-medium text-sm transition-all duration-200 active:scale-95",
                                color
                            )}
                        >
                            <Icon className="w-5 h-5" />
                            {label}
                        </button>
                    ))}
                </div>
                <button
                    onClick={() => setShowSelector(false)}
                    className="w-full py-2 text-sm text-gray-400 hover:text-gray-600 transition-colors"
                >
                    Cancelar
                </button>
            </div>
        )
    }

    return (
        <button
            onClick={() => setShowSelector(true)}
            disabled={isLoading || currentEntry.status === 'paused'}
            className="w-full flex items-center justify-center gap-3 py-4 px-6 bg-gradient-to-r from-amber-100 to-orange-100 text-amber-700 font-bold rounded-2xl hover:from-amber-200 hover:to-orange-200 transition-all duration-200 border-2 border-amber-200 disabled:opacity-50 active:scale-95"
        >
            <Pause className="w-5 h-5" />
            Iniciar pausa
        </button>
    )
}
